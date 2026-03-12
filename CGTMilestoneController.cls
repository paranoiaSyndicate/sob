public with sharing class CGTMilestoneController {

    // ─── Network Summary ──────────────────────────────────────────────────────

    @AuraEnabled(cacheable=true)
    public static Map<String, Object> getNetworkSummary() {
        try {
            Map<String, Object> summary = new Map<String, Object>();

            List<CGT_Site__c> allSites = [
                SELECT Id, Name, Site_Type__c, Pathway__c, Site_Status__c
                FROM CGT_Site__c
                WITH SECURITY_ENFORCED
            ];

            Integer totalSites     = allSites.size();
            Integer activatedSites = 0;
            Integer inProgressSites = 0;
            Map<String, Integer> byType = new Map<String, Integer>{
                'Supply Site' => 0, 'Apheresis Site' => 0, 'Infusion Site' => 0
            };

            for (CGT_Site__c s : allSites) {
                if (s.Site_Status__c == 'Activated')   activatedSites++;
                if (s.Site_Status__c == 'In Progress') inProgressSites++;
                if (s.Site_Type__c != null && byType.containsKey(s.Site_Type__c)) {
                    byType.put(s.Site_Type__c, byType.get(s.Site_Type__c) + 1);
                }
            }

            // Count blocked milestone stages across the network
            Integer blockedCount = [
                SELECT COUNT() FROM Site_Milestone_Stage__c
                WHERE Stage_Status__c = 'Blocked'
                WITH SECURITY_ENFORCED
            ];

            summary.put('totalSites',       totalSites);
            summary.put('activatedSites',   activatedSites);
            summary.put('inProgressSites',  inProgressSites);
            summary.put('blockedMilestones', blockedCount);
            summary.put('breakdown',        byType);

            return summary;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving network summary: ' + e.getMessage());
        }
    }

    // ─── Site List ────────────────────────────────────────────────────────────

    @AuraEnabled(cacheable=true)
    public static List<CGT_Site__c> getSitesByTypeAndPathway(String siteType, String pathway) {
        try {
            String q = 'SELECT Id, Name, Site_Type__c, Pathway__c, Site_Status__c, ' +
                       'Current_Milestone_Group__c, Completion_Percentage__c, ' +
                       'Strategic_Tier__c, Region__c, Activation_Date__c ' +
                       'FROM CGT_Site__c WHERE Id != null';

            if (String.isNotBlank(siteType) && siteType != 'All') {
                q += ' AND Site_Type__c = :siteType';
            }
            if (String.isNotBlank(pathway) && pathway != 'All') {
                q += ' AND Pathway__c = :pathway';
            }
            q += ' WITH SECURITY_ENFORCED ORDER BY Name ASC';

            return Database.query(q);
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving sites: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<CGT_Site__c> getCGTSites(String siteType, String pathway) {
        return getSitesByTypeAndPathway(siteType, pathway);
    }

    // ─── Milestone Stages for a Site ─────────────────────────────────────────

    /**
     * Returns the 7 PRD phase stages for a given CGT_Site__c, grouped as a
     * list of maps so the LWC cgtMilestoneTracker can render them.
     */
    @AuraEnabled(cacheable=true)
    public static List<Map<String, Object>> getMilestonesForSite(String siteId) {
        try {
            if (String.isBlank(siteId)) {
                throw new AuraHandledException('Site ID is required.');
            }

            List<Site_Milestone_Stage__c> stages = [
                SELECT Id, Name, Milestone_Group__c, Stage_Order__c,
                       Stage_Status__c, Completion_Percentage__c,
                       Target_Date__c, Completed_Date__c, Stage_Notes__c
                FROM Site_Milestone_Stage__c
                WHERE CGT_Site__c = :siteId
                ORDER BY Stage_Order__c ASC
                WITH SECURITY_ENFORCED
            ];

            List<Map<String, Object>> result = new List<Map<String, Object>>();
            for (Site_Milestone_Stage__c stg : stages) {
                Map<String, Object> m = new Map<String, Object>();
                m.put('id',                 stg.Id);
                m.put('name',               stg.Name);
                m.put('milestoneGroup',     stg.Milestone_Group__c);
                m.put('stageOrder',         stg.Stage_Order__c);
                m.put('status',             stg.Stage_Status__c);
                m.put('completionPct',      stg.Completion_Percentage__c);
                m.put('targetDate',         stg.Target_Date__c);
                m.put('completedDate',      stg.Completed_Date__c);
                m.put('notes',              stg.Stage_Notes__c);
                result.add(m);
            }
            return result;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving milestones: ' + e.getMessage());
        }
    }

    // ─── Milestone Stage Updates ──────────────────────────────────────────────

    @AuraEnabled
    public static void updateMilestoneStatus(String milestoneId, String status) {
        try {
            if (String.isBlank(milestoneId) || String.isBlank(status)) {
                throw new AuraHandledException('Stage ID and status are required.');
            }
            List<String> validStatuses = new List<String>{
                'Not Started', 'In Progress', 'Pending Approval', 'Completed', 'Blocked'
            };
            if (!validStatuses.contains(status)) {
                throw new AuraHandledException('Invalid status value: ' + status);
            }

            Site_Milestone_Stage__c stg = new Site_Milestone_Stage__c(
                Id             = milestoneId,
                Stage_Status__c = status
            );
            update stg;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error updating stage status: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error updating stage status: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void saveMilestoneFields(String milestoneId, String fieldsJson) {
        try {
            if (String.isBlank(milestoneId) || String.isBlank(fieldsJson)) {
                throw new AuraHandledException('Stage ID and fields JSON are required.');
            }

            Map<String, Object> fields = (Map<String, Object>) JSON.deserializeUntyped(fieldsJson);
            Site_Milestone_Stage__c stg = new Site_Milestone_Stage__c(Id = milestoneId);

            if (fields.containsKey('Stage_Status__c')) {
                stg.Stage_Status__c = String.valueOf(fields.get('Stage_Status__c'));
            }
            if (fields.containsKey('Target_Date__c') && fields.get('Target_Date__c') != null) {
                stg.Target_Date__c = Date.valueOf(String.valueOf(fields.get('Target_Date__c')));
            }
            if (fields.containsKey('Stage_Notes__c')) {
                stg.Stage_Notes__c = String.valueOf(fields.get('Stage_Notes__c'));
            }
            if (fields.containsKey('Completion_Percentage__c') && fields.get('Completion_Percentage__c') != null) {
                stg.Completion_Percentage__c = Decimal.valueOf(String.valueOf(fields.get('Completion_Percentage__c')));
            }

            update stg;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error saving stage fields: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error saving stage fields: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void submitMilestoneForApproval(String milestoneId) {
        try {
            if (String.isBlank(milestoneId)) {
                throw new AuraHandledException('Stage ID is required.');
            }

            Site_Milestone_Stage__c stg = new Site_Milestone_Stage__c(
                Id              = milestoneId,
                Stage_Status__c = 'Pending Approval'
            );
            update stg;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error submitting stage for approval: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error submitting stage for approval: ' + e.getMessage());
        }
    }

    // ─── Commercial Onboarding Wizard ─────────────────────────────────────────

    /**
     * Creates a new CGT_Site__c record for the Commercial pathway wizard,
     * then seeds 7 PRD milestone-phase stage records via SiteStageGenerator.
     * Returns the new record Id so the LWC can navigate directly to it.
     */
    @AuraEnabled
    public static Id createCommercialSite(String siteType) {
        if (String.isBlank(siteType)) {
            throw new AuraHandledException('Site type is required.');
        }

        List<String> validTypes = new List<String>{
            'Supply Site', 'Apheresis Site', 'Infusion Site'
        };
        if (!validTypes.contains(siteType)) {
            throw new AuraHandledException('Invalid site type: ' + siteType);
        }

        try {
            CGT_Site__c site = new CGT_Site__c(
                Name                       = siteType + ' – ' + Date.today().format(),
                Site_Type__c               = siteType,
                Pathway__c                 = 'Commercial',
                Current_Milestone_Group__c = 'Site Qualification',
                Site_Status__c             = 'Candidate',
                Completion_Percentage__c   = 0
            );
            insert site;

            SiteStageGenerator.syncCGTStages(site);
            return site.Id;
        } catch (DmlException e) {
            throw new AuraHandledException('Error creating site: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error creating site: ' + e.getMessage());
        }
    }
}


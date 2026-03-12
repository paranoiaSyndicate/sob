public with sharing class CGTMilestoneController {

    @AuraEnabled(cacheable=true)
    public static Map<String, Object> getNetworkSummary() {
        try {
            Map<String, Object> summary = new Map<String, Object>();

            List<CGT_Site__c> allSites = [
                SELECT Id, Name, Site_Type__c, Pathway__c, Status__c
                FROM CGT_Site__c
                WITH SECURITY_ENFORCED
            ];

            Integer totalSites = allSites.size();
            Integer activatedSites = 0;
            Integer inProgressSites = 0;
            Map<String, Integer> byType = new Map<String, Integer>{
                'Supply' => 0, 'Apheresis' => 0, 'Infusion' => 0
            };

            for (CGT_Site__c s : allSites) {
                if (s.Status__c == 'Activated') activatedSites++;
                if (s.Status__c == 'In Progress') inProgressSites++;
                if (s.Site_Type__c != null && byType.containsKey(s.Site_Type__c)) {
                    byType.put(s.Site_Type__c, byType.get(s.Site_Type__c) + 1);
                }
            }

            List<CGT_Milestone__c> blockedList = [
                SELECT Id FROM CGT_Milestone__c
                WHERE Status__c = 'Blocked'
                WITH SECURITY_ENFORCED
            ];

            summary.put('totalSites', totalSites);
            summary.put('activatedSites', activatedSites);
            summary.put('inProgressSites', inProgressSites);
            summary.put('blockedMilestones', blockedList.size());
            summary.put('breakdown', byType);

            return summary;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving network summary: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<CGT_Site__c> getSitesByTypeAndPathway(String siteType, String pathway) {
        try {
            String baseQuery = 'SELECT Id, Name, Site_Type__c, Pathway__c, Status__c, ' +
                               'Primary_Contact__c, Region__c, Last_Activity_Date__c ' +
                               'FROM CGT_Site__c WHERE Id != null';

            if (String.isNotBlank(siteType) && siteType != 'All') {
                baseQuery += ' AND Site_Type__c = :siteType';
            }
            if (String.isNotBlank(pathway) && pathway != 'All') {
                baseQuery += ' AND Pathway__c = :pathway';
            }
            baseQuery += ' WITH SECURITY_ENFORCED ORDER BY Name ASC';

            return Database.query(baseQuery);
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving sites: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Map<String, Object>> getMilestonesForSite(String siteId) {
        try {
            if (String.isBlank(siteId)) {
                throw new AuraHandledException('Site ID is required.');
            }

            List<CGT_Milestone_Group__c> groups = [
                SELECT Id, Name, Sort_Order__c, Icon__c,
                (
                    SELECT Id, Name, Status__c, Target_Date__c, Owner_Name__c,
                           UI_Section__c, Applicability__c, Pathway_Applicability__c,
                           Completion_Notes__c, Sort_Order__c
                    FROM CGT_Milestones__r
                    WHERE Site__c = :siteId
                    ORDER BY Sort_Order__c ASC
                )
                FROM CGT_Milestone_Group__c
                ORDER BY Sort_Order__c ASC
                WITH SECURITY_ENFORCED
            ];

            List<Map<String, Object>> result = new List<Map<String, Object>>();
            for (CGT_Milestone_Group__c grp : groups) {
                Map<String, Object> groupMap = new Map<String, Object>();
                groupMap.put('id', grp.Id);
                groupMap.put('name', grp.Name);
                groupMap.put('icon', grp.Icon__c);
                groupMap.put('sortOrder', grp.Sort_Order__c);

                List<Map<String, Object>> milestones = new List<Map<String, Object>>();
                for (CGT_Milestone__c m : grp.CGT_Milestones__r) {
                    Map<String, Object> mMap = new Map<String, Object>();
                    mMap.put('id', m.Id);
                    mMap.put('name', m.Name);
                    mMap.put('status', m.Status__c);
                    mMap.put('targetDate', m.Target_Date__c);
                    mMap.put('owner', m.Owner_Name__c);
                    mMap.put('uiSection', m.UI_Section__c);
                    mMap.put('applicability', m.Applicability__c);
                    mMap.put('pathwayApplicability', m.Pathway_Applicability__c);
                    mMap.put('completionNotes', m.Completion_Notes__c);
                    milestones.add(mMap);
                }
                groupMap.put('milestones', milestones);
                result.add(groupMap);
            }
            return result;
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving milestones: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void updateMilestoneStatus(String milestoneId, String status) {
        try {
            if (String.isBlank(milestoneId) || String.isBlank(status)) {
                throw new AuraHandledException('Milestone ID and status are required.');
            }
            List<String> validStatuses = new List<String>{
                'Not Started', 'In Progress', 'Pending Approval', 'Approved', 'Blocked'
            };
            if (!validStatuses.contains(status)) {
                throw new AuraHandledException('Invalid status value: ' + status);
            }

            CGT_Milestone__c m = new CGT_Milestone__c(Id = milestoneId, Status__c = status);
            update m;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error updating milestone status: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error updating milestone status: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void saveMilestoneFields(String milestoneId, String fieldsJson) {
        try {
            if (String.isBlank(milestoneId) || String.isBlank(fieldsJson)) {
                throw new AuraHandledException('Milestone ID and fields JSON are required.');
            }

            Map<String, Object> fields = (Map<String, Object>) JSON.deserializeUntyped(fieldsJson);
            CGT_Milestone__c m = new CGT_Milestone__c(Id = milestoneId);

            if (fields.containsKey('Target_Date__c') && fields.get('Target_Date__c') != null) {
                m.Target_Date__c = Date.valueOf(String.valueOf(fields.get('Target_Date__c')));
            }
            if (fields.containsKey('Owner_Name__c')) {
                m.Owner_Name__c = String.valueOf(fields.get('Owner_Name__c'));
            }
            if (fields.containsKey('Completion_Notes__c')) {
                m.Completion_Notes__c = String.valueOf(fields.get('Completion_Notes__c'));
            }
            if (fields.containsKey('Status__c')) {
                m.Status__c = String.valueOf(fields.get('Status__c'));
            }

            update m;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error saving milestone fields: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error saving milestone fields: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static void submitMilestoneForApproval(String milestoneId) {
        try {
            if (String.isBlank(milestoneId)) {
                throw new AuraHandledException('Milestone ID is required.');
            }

            CGT_Milestone__c m = new CGT_Milestone__c(
                Id = milestoneId,
                Status__c = 'Pending Approval',
                Submitted_Date__c = Date.today()
            );
            update m;
        } catch (AuraHandledException e) {
            throw e;
        } catch (DmlException e) {
            throw new AuraHandledException('Error submitting milestone for approval: ' + e.getDmlMessage(0));
        } catch (Exception e) {
            throw new AuraHandledException('Error submitting milestone for approval: ' + e.getMessage());
        }
    }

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
                Name                    = siteType + ' – ' + Date.today().format(),
                Site_Type__c            = siteType,
                Pathway__c              = 'Commercial',
                Current_Milestone_Group__c = 'Site Qualification',
                Site_Status__c          = 'Candidate',
                Completion_Percentage__c = 0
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

    /**
     * Returns all CGT_Site__c records with site type & status data.
     */
    @AuraEnabled(cacheable=true)
    public static List<CGT_Site__c> getCGTSites(String siteType, String pathway) {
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
            throw new AuraHandledException('Error retrieving CGT sites: ' + e.getMessage());
        }
    }
}

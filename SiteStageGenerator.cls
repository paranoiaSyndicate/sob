public class SiteStageGenerator {
    public static void syncStages(Site_Onboarding_Commercial__c site, Map<String, String> stagePercentages) {
        // Delete existing child stage records
        List<Site_Onboarding_Stage__c> oldStages = [
            SELECT Id FROM Site_Onboarding_Stage__c WHERE Site_Onboarding_Commercial__c = :site.Id
        ];
        delete oldStages;

        List<String> orderedStages = new List<String>{
            'Primary Center Info', 'Referral', 'Apheresis & Qualification/Communication',
            'Contacts Info', 'Clinical Trial Info', 'Market Access/Payers', 'Contracts/Doc',
            'IT Security', 'Technical Qualification', 'Activate Site'
        };

        List<Site_Onboarding_Stage__c> newStages = new List<Site_Onboarding_Stage__c>();
        Boolean markCompleted = true;
        Integer i = 1;

        for (String stage : orderedStages) {
            if (stage == site.Stage__c) {
                markCompleted = false;
            }

            Site_Onboarding_Stage__c stageRecord = new Site_Onboarding_Stage__c();
            stageRecord.Site_Onboarding_Commercial__c = site.Id;
            stageRecord.Stage_Name__c = stage;
            stageRecord.Stage_Order__c = i++;
            stageRecord.Stage_Completed__c = markCompleted;
            stageRecord.Stage_Percentage__c = Integer.valueOf(stagePercentages.get(stage));
            newStages.add(stageRecord);
        }

        insert newStages;
    }
    
    public static void syncClinicalStages(SiteOnboarding__c site, Map<String, String> stagePercentages) {
        System.debug('stagePercentages'+stagePercentages);
        // Delete existing stages
        List<Site_Onboarding_Clinical_Stage__c> oldStages = [
            SELECT Id 
            FROM Site_Onboarding_Clinical_Stage__c 
            WHERE Site_Onboarding_Clinical__c = :site.Id
        ];
        if (!oldStages.isEmpty()) delete oldStages;
        
        // Define stage processing order
        List<String> orderedStages = new List<String>{
            'Site Selection',
            'NDA Signed',
             'Signed MOU',
             'IT Ready',
             'Technically Ready',
              'Agreement Signed',
              'Training Complete',
              'Activate Site'
        };
        
        // Create new stage records
        List<Site_Onboarding_Clinical_Stage__c> newStages = new List<Site_Onboarding_Clinical_Stage__c>();
        Boolean markCompleted = true;
        Integer i = 1;
        
        for (String stage : orderedStages) {
            if (stage == site.Stage__c) markCompleted = false;
            System.debug(stage+Integer.valueOf(stagePercentages.get(stage))
            );
            Site_Onboarding_Clinical_Stage__c stageRec = new Site_Onboarding_Clinical_Stage__c(
                Site_Onboarding_Clinical__c = site.Id,
                Stage_Name__c = stage,
                Stage_Order__c = i++,
                Stage_Completed__c = markCompleted,
                Stage_Percentage__c = Integer.valueOf(stagePercentages.get(stage))
            );
            newStages.add(stageRec);
        }
        insert newStages;
    }

    /**
     * Creates 7 PRD-aligned milestone phase records on CGT_Site__c.
     * Uses the new Site_Milestone_Stage__c object.
     * Existing stages for the site are deleted and replaced.
     */
    public static void syncCGTStages(CGT_Site__c site) {
        // Remove any existing stage records for this site
        List<Site_Milestone_Stage__c> oldStages = [
            SELECT Id FROM Site_Milestone_Stage__c WHERE CGT_Site__c = :site.Id
        ];
        if (!oldStages.isEmpty()) {
            delete oldStages;
        }

        // 7 PRD lifecycle phases with equal base weighting
        List<Map<String, Object>> phases = new List<Map<String, Object>>{
            new Map<String,Object>{ 'name' => 'Site Qualification',         'order' => 1, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Contracting & QA',           'order' => 2, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Operational Setup',          'order' => 3, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Training & Certification',   'order' => 4, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Access Readiness',           'order' => 5, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Activation & First Patient', 'order' => 6, 'pct' => 0 },
            new Map<String,Object>{ 'name' => 'Ongoing Performance',        'order' => 7, 'pct' => 0 }
        };

        List<Site_Milestone_Stage__c> newStages = new List<Site_Milestone_Stage__c>();
        for (Map<String, Object> phase : phases) {
            Site_Milestone_Stage__c stg = new Site_Milestone_Stage__c(
                CGT_Site__c            = site.Id,
                Name                   = (String)  phase.get('name'),
                Milestone_Group__c     = (String)  phase.get('name'),
                Stage_Order__c         = (Integer) phase.get('order'),
                Stage_Status__c        = (Integer) phase.get('order') == 1 ? 'In Progress' : 'Not Started',
                Completion_Percentage__c = (Integer) phase.get('pct')
            );
            newStages.add(stg);
        }
        insert newStages;
    }
}

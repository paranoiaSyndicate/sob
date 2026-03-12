public with sharing class SiteOnboardingController {
    @AuraEnabled(cacheable=true)
    public static List<Map<String, Object>> getOnboardingProgress() {
        try {
            List<Site_Onboarding_Commercial__c> sites = [
                SELECT Id, Name, Stage__c 
                FROM Site_Onboarding_Commercial__c
                WITH SECURITY_ENFORCED
            ];

            List<String> stages = new List<String>{
                'Primary Center Info',
                'Referral',
                'Apheresis & Qualification/Communication',
                'Contacts Info',
                'Clinical Trial Info',
                'Market Access/Payers',
                'Contracts/Doc',
                'IT Security',
                'Technical Qualification',
                'Activate Site'
            };

            Map<String, Integer> stageWeights = new Map<String, Integer>();
            Integer weightPerStage = 100 / stages.size(); // Equal weight for each stage (e.g., 10% for 10 stages)
            for (String stage : stages) {
                stageWeights.put(stage, weightPerStage);
            }

            List<Map<String, Object>> progressData = new List<Map<String, Object>>();
            for (Site_Onboarding_Commercial__c site : sites) {
                Map<String, Object> entry = new Map<String, Object>();
                entry.put('name', site.Name);

                Integer totalProgress = 0;
                Boolean currentStageReached = false;

                for (String stage : stages) {
                    if (stage == site.Stage__c) {
                        entry.put(stage, stageWeights.get(stage));
                        totalProgress += stageWeights.get(stage);
                        currentStageReached = true;
                    } else if (!currentStageReached) {
                        entry.put(stage, stageWeights.get(stage));
                        totalProgress += stageWeights.get(stage);
                    } else {
                        entry.put(stage, 0);
                    }
                }
                entry.put('total', totalProgress);
                progressData.add(entry);
            }

            return progressData;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving onboarding progress: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static Map<String, Integer> getRecordCounts() {
        Map<String, Integer> counts = new Map<String, Integer>();
        
        // Query counts for each object
        counts.put('Product__c', [SELECT COUNT() FROM Product__c]);
        counts.put('Product2', [SELECT COUNT() FROM Product2]);
        counts.put('Account', [SELECT COUNT() FROM Account]);
        counts.put('Contact', [SELECT COUNT() FROM Contact]);
        counts.put('Task', [SELECT COUNT() FROM Task]);
        counts.put('Document_CIR__c', [SELECT COUNT() FROM Document_CIR__c]);
        counts.put('SiteOnboarding__c', [SELECT COUNT() FROM SiteOnboarding__c]);
        counts.put('Site_Onboarding_Commercial__c', [SELECT COUNT() FROM Site_Onboarding_Commercial__c]);
        
        return counts;
    }
}
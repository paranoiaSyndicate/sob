/**
* @File Name : OnboardingProgressController.cls
* @Description :
* @Author :
* @Last Modified By :
* @Last Modified On : May 23, 2025
* @Modification Log :
*==============================================================================
* Ver | Date | Author | Modification
*==============================================================================
* 1.0 | May 23, 2025 |   | Initial Version
**/

public with sharing class OnboardingProgressController {
    @AuraEnabled(cacheable=true)
    public static List<Site_Onboarding_Commercial__c> getSites() {
        return [
            SELECT Id, Name, Onboarding_Progress__c,
                   Primary_Center_Info_Completed__c, Referral_Completed__c,
                   Apheresis_Qualification_Completed__c, Contacts_Info_Completed__c,
                   Clinical_Trial_Info_Completed__c, Market_Access_Payers_Completed__c,
                   Contracts_Doc_Completed__c, IT_Security_Completed__c,
                   Technical_Qualification_Completed__c, Activate_Site_Completed__c
            FROM Site_Onboarding_Commercial__c
            LIMIT 36
        ];
    }
}
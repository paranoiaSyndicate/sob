public with sharing class OnboardingFileController {

    @AuraEnabled
    public static List<FileWrapper> getFilesForStage(Id recordId, String stage) {
        List<FileWrapper> results = new List<FileWrapper>();

        // First query File_Metadata__c to get ContentDocumentId as text
        List<File_Metadata__c> metadataList = [
            SELECT Content_Document_Id__c, Stage__c, Site_Onboarding__c
            FROM File_Metadata__c
            WHERE Site_Onboarding__c = :recordId AND Stage__c = :stage
        ];

        // Collect all ContentDocumentIds for bulk query
        Set<Id> docIds = new Set<Id>();
        for (File_Metadata__c meta : metadataList) {
            if (meta.Content_Document_Id__c != null) {
                docIds.add(Id.valueOf(meta.Content_Document_Id__c));
            }
        }

        // Query ContentDocument for details
        Map<Id, ContentDocument> contentDocs = new Map<Id, ContentDocument>();
        if (!docIds.isEmpty()) {
            for (ContentDocument cd : [
                SELECT Id, Title, CreatedDate, CreatedBy.Name
                FROM ContentDocument
                WHERE Id IN :docIds
            ]) {
                contentDocs.put(cd.Id, cd);
            }
        }

        // Build results
        for (File_Metadata__c meta : metadataList) {
            if (meta.Content_Document_Id__c != null) {
                Id cdId = Id.valueOf(meta.Content_Document_Id__c);
                ContentDocument cd = contentDocs.get(cdId);
                if (cd != null) {
                    results.add(new FileWrapper(
                        meta.Content_Document_Id__c,
                        cd.Title,
                        cd.CreatedDate,
                        cd.CreatedBy.Name
                    ));
                }
            }
        }

        return results;
    }

    @AuraEnabled
    public static void deleteFile(Id contentDocumentId, Id recordId, String stage) {
        // Delete ContentDocumentLink records
        List<ContentDocumentLink> links = [
            SELECT Id FROM ContentDocumentLink
            WHERE ContentDocumentId = :contentDocumentId AND LinkedEntityId = :recordId
        ];
        delete links;

        // Delete File_Metadata__c records
        List<File_Metadata__c> metaToDelete = [
            SELECT Id FROM File_Metadata__c
            WHERE Content_Document_Id__c = :contentDocumentId AND Site_Onboarding__c = :recordId AND Stage__c = :stage
        ];
        delete metaToDelete;
    }

    public class FileWrapper {
        @AuraEnabled public String documentId;
        @AuraEnabled public String title;
        @AuraEnabled public DateTime createdDate;
        @AuraEnabled public String uploadedBy;

        public FileWrapper(String docId, String title, DateTime created, String uploadedBy) {
            this.documentId = docId;
            this.title = title;
            this.createdDate = created;
            this.uploadedBy = uploadedBy;
        }
    }

    @AuraEnabled
    public static void insertFileMetadata(Id contentDocumentId, Id recordId, String stage) {
        File_Metadata__c meta = new File_Metadata__c(
            Content_Document_Id__c = contentDocumentId,
            Site_Onboarding__c = recordId,
            Stage__c = stage
        );
        insert meta;
    }
}
import { api,track, LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getRecordCounts from '@salesforce/apex/SiteOnboardingController.getRecordCounts';

export default class SiteOnboardingHome extends NavigationMixin(LightningElement) {
    isLoading = true;
    clinicalSites = 42;
    commercialSites = 28;
    activatedSites = 35;
    @track recordCounts = {
        Product__c: 0,
        Product2: 0,
        Account: 0,
        Contact: 0,
        Task: 0,
        Document_CIR__c: 0,
        SiteOnboarding__c: 0,
        Site_Onboarding_Commercial__c: 0
    };
    @track labels = {
        products: 'Products',
        studies: 'Studies',
        sites: 'Sites',
        contacts: 'Contacts',
        activities: 'My Activities',
        documents: 'Documents',
        clinicalOnboarding: 'Clinical Site Onboarding',
        commercialOnboarding: 'Commercial Site Onboarding'
    };

    connectedCallback() {
       // Fetch record counts
        getRecordCounts()
            .then(result => {
                this.recordCounts = result;
                this.clinicalSites = result['SiteOnboarding__c'];
                this.commercialSites = result['Site_Onboarding_Commercial__c'];
                // Update labels with counts
                this.labels = {
                    products: `Products (${result['Product__c']})`,
                    studies: `Studies (${result['Product2']})`,
                    sites: `Sites (${result['Account']})`,
                    contacts: `Contacts (${result['Contact']})`,
                    activities: `My Activities (${result['Task']})`,
                    documents: `Documents (${result['Document_CIR__c']})`,
                    clinicalOnboarding: `Clinical Site Onboarding (${result['SiteOnboarding__c']})`,
                    commercialOnboarding: `Commercial Site Onboarding (${result['Site_Onboarding_Commercial__c']})`
                };
                this.isLoading = false;
                this.renderChart();
            })
            .catch(error => {
                console.error('Error fetching record counts:', error);
                this.isLoading = false;
            });
    }

    renderChart() {
        // Chart rendering logic would go here
        // Using Chart.js or similar library
    }

    navigateToClinicalOnboarding() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'SiteOnboarding__c',
                actionName: 'list'
            }
        });
    }

    navigateToCommercialOnboarding() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Site_Onboarding_Commercial__c',
                actionName: 'list'
            }
        });
    }

    navigateToSites() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Account',
                actionName: 'list'
            }
        });
    }
    navigateToClinicalDashboard() {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: '01Z8c000000vhz5EAA', // Replace with your Dashboard Id
                objectApiName: 'Dashboard',
                actionName: 'view'
            }
        });
    }
    navigateToCommercialDashboard() {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: '01ZKa0000017KooMAE', // Replace with your Dashboard Id
                objectApiName: 'Dashboard',
                actionName: 'view'
            }
        });
    }
    navigateToReportsTab() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Report',
                actionName: 'home'
            }
        });
    }
navigateToProducts() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Product__c',
                actionName: 'list'
            }
        });
    }
    navigateToStudies() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Product2',
                actionName: 'list'
            }
        });
    }
    navigateToContacts() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Contact',
                actionName: 'list'
            }
        });
    }
    navigateToActivities() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Task',
                actionName: 'list'
            }
        });
    }
    navigateToDocuments() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Document_CIR__c',
                actionName: 'list'
            }
        });
    }

    navigateToCGTMilestoneTracker() {
        this[NavigationMixin.Navigate]({
            type: 'standard__navItemPage',
            attributes: {
                apiName: 'CGT_Milestone_Tracker'
            }
        });
    }

    navigateToCGTNetworkDashboard() {
        this[NavigationMixin.Navigate]({
            type: 'standard__navItemPage',
            attributes: {
                apiName: 'CGT_Network_Dashboard'
            }
        });
    }

    openWizard() {
        this[NavigationMixin.Navigate]({
            type: 'standard__navItemPage',
            attributes: {
                apiName: 'CGT_Start_Onboarding'
            }
        });
    }

    navigateToCGTSites() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'CGT_Site__c',
                actionName: 'list'
            }
        });
    }
    // Add similar navigation methods for:
    // navigateToProducts, navigateToStudies, navigateToContacts, 
    // navigateToActivities, navigateToDocuments, navigateToReports
}
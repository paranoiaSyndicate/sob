import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import createCommercialSite from '@salesforce/apex/CGTMilestoneController.createCommercialSite';

export default class CgtStartOnboardingWizard extends NavigationMixin(LightningElement) {

    @track selectedType = '';
    @track isCreating = false;
    @track errorMessage = '';

    // ── Selection state helpers ───────────────────────────────────────────────

    get isSupplySelected()    { return this.selectedType === 'Supply Site'; }
    get isApheresisSelected() { return this.selectedType === 'Apheresis Site'; }
    get isInfusionSelected()  { return this.selectedType === 'Infusion Site'; }

    get supplyCardClass() {
        return `type-card${this.isSupplySelected ? ' type-card--selected' : ''}`;
    }
    get apheresisCardClass() {
        return `type-card${this.isApheresisSelected ? ' type-card--selected' : ''}`;
    }
    get infusionCardClass() {
        return `type-card${this.isInfusionSelected ? ' type-card--selected' : ''}`;
    }

    get disableCreate() { return !this.selectedType || this.isCreating; }

    get createButtonLabel() {
        return this.isCreating
            ? 'Creating...'
            : this.selectedType
                ? `Create ${this.selectedType} & Start Onboarding`
                : 'Create Site & Start Onboarding';
    }

    // ── Event handlers ────────────────────────────────────────────────────────

    handleCardClick(event) {
        this.selectedType = event.currentTarget.dataset.value;
        this.errorMessage = '';
    }

    handleCancel() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: { objectApiName: 'CGT_Site__c', actionName: 'list' }
        });
    }

    createSite() {
        if (!this.selectedType) return;

        this.isCreating = true;
        this.errorMessage = '';

        createCommercialSite({ siteType: this.selectedType })
            .then(recordId => {
                this[NavigationMixin.Navigate]({
                    type: 'standard__recordPage',
                    attributes: {
                        recordId,
                        objectApiName: 'CGT_Site__c',
                        actionName: 'view'
                    }
                });
            })
            .catch(error => {
                this.errorMessage = error.body
                    ? error.body.message
                    : 'An unexpected error occurred. Please try again.';
                this.isCreating = false;
            });
    }
}

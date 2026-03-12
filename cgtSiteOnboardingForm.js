import { LightningElement, api, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

// ─── Constants ───────────────────────────────────────────────────────────────
const ALL_SITES         = ['Supply Site', 'Apheresis Site', 'Infusion Site'];
const APH_INF           = ['Apheresis Site', 'Infusion Site'];
const INF_ONLY          = ['Infusion Site'];

/** Convert a flat string array into lightning-combobox options. */
const mkOpts = arr => arr.map(v => ({ label: v, value: v }));

// ─── Section schema ──────────────────────────────────────────────────────────
const SECTION_SCHEMA = [
    // 1 ─ Identity
    {
        id: 'sec-identity',
        name: 'Identity',
        icon: 'utility:identity',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'siteType',   label: 'Site Type', type: 'picklist', required: true,  options: mkOpts(['Supply Site', 'Apheresis Site', 'Infusion Site']) },
            { id: 'pathway',    label: 'Pathway',   type: 'picklist', required: true,  options: mkOpts(['Commercial', 'Clinical']) },
            { id: 'region',     label: 'Region',    type: 'picklist', required: false, options: mkOpts(['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West', 'International']) },
            { id: 'npiNumber',  label: 'NPI Number',type: 'text',     required: true  },
            { id: 'indication', label: 'Indication',type: 'picklist', required: false, options: mkOpts(['DLBCL', 'ALL', 'MM', 'FL', 'MCL', 'MZL', 'CLL', 'Other']) },
        ],
    },
    // 2 ─ People & Governance
    {
        id: 'sec-people',
        name: 'People & Governance',
        icon: 'utility:people',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'piName',                   label: 'PI Name',                       type: 'text',     required: true  },
            { id: 'cgtCoordinator',           label: 'CGT Coordinator',               type: 'text',     required: false },
            { id: 'pharmacyLead',             label: 'Pharmacy Lead',                 type: 'text',     required: false },
            { id: 'qualityLead',              label: 'Quality Lead',                  type: 'text',     required: false },
            { id: 'governanceCommitteeFlag',  label: 'Governance Committee Active',   type: 'checkbox', required: false },
        ],
    },
    // 3 ─ Capacity & Infrastructure
    {
        id: 'sec-capacity',
        name: 'Capacity & Infrastructure',
        icon: 'utility:settings',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'icuBeds',              label: 'ICU Beds',                    type: 'number',   required: false },
            { id: 'infusionChairs',       label: 'Infusion Chairs',             type: 'number',   required: false },
            { id: 'apheresisChairs',      label: 'Apheresis Chairs',            type: 'number',   required: false, applicability: APH_INF },
            { id: 'cryostorageCapacity',  label: 'Cryo Storage Capacity (units)',type: 'number',  required: false },
            { id: 'weekendCoverage',      label: 'Weekend Coverage Available',  type: 'checkbox', required: false },
            { id: 'escalation24x7',       label: '24/7 Escalation Available',   type: 'checkbox', required: false },
        ],
    },
    // 4 ─ Accreditation & Capability
    {
        id: 'sec-accreditation',
        name: 'Accreditation & Capability',
        icon: 'utility:approval',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'factJacieAccredited',    label: 'FACT/JACIE Accredited',      type: 'checkbox', required: false },
            { id: 'cgtExperience',          label: 'CGT Experience Level',        type: 'picklist', required: false, options: mkOpts(['None', '1-5 patients', '6-20 patients', '20+ patients']) },
            { id: 'annualPatientVolume',    label: 'Annual Patient Volume',       type: 'number',   required: false },
            { id: 'competingCGTProducts',   label: 'Competing CGT Products',      type: 'textarea', required: false },
        ],
    },
    // 5 ─ Contracts & Agreements
    {
        id: 'sec-contracts',
        name: 'Contracts & Agreements',
        icon: 'utility:record',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'msaStatus',                label: 'MSA Status',               type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Negotiation', 'Executed']) },
            { id: 'msaSignedDate',            label: 'MSA Signed Date',           type: 'date',     required: false },
            { id: 'ctaStatus',                label: 'CTA Status',                type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Review', 'Executed']), applicability: APH_INF },
            { id: 'qualityAgreementStatus',   label: 'Quality Agreement Status',  type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Review', 'Finalized']) },
            { id: 'allContractsExecuted',     label: 'All Contracts Executed',    type: 'checkbox', required: false },
        ],
    },
    // 6 ─ Quality & Compliance
    {
        id: 'sec-quality',
        name: 'Quality & Compliance',
        icon: 'utility:check',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'qaStatus',           label: 'QA Status',           type: 'picklist', required: false, options: mkOpts(['Pending', 'Approved', 'Conditional', 'Failed']) },
            { id: 'lastInspectionDate', label: 'Last Inspection Date', type: 'date',     required: false },
            { id: 'openDeviations',     label: 'Open Deviations',      type: 'number',   required: false },
            { id: 'complianceNotes',    label: 'Compliance Notes',     type: 'textarea', required: false },
        ],
    },
    // 7 ─ Pricing & Commercial Terms  (Commercial pathway only)
    {
        id: 'sec-pricing',
        name: 'Pricing & Commercial Terms',
        icon: 'utility:currency',
        applicability: ALL_SITES,
        pathwayApplicability: 'Commercial',
        fields: [
            { id: 'contractPrice', label: 'Contract Price',  type: 'currency', required: false },
            { id: 'pricingTier',   label: 'Pricing Tier',    type: 'picklist', required: false, options: mkOpts(['Standard', 'Preferred', 'Strategic']) },
            { id: 'pricingNotes',  label: 'Pricing Notes',   type: 'textarea', required: false },
        ],
    },
    // 8 ─ Workflow & Process
    {
        id: 'sec-workflow',
        name: 'Workflow & Process',
        icon: 'utility:flow',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'workflowMappingComplete',  label: 'Workflow Mapping Complete',   type: 'checkbox', required: false },
            { id: 'patientFlowDescription',   label: 'Patient Flow Description',    type: 'textarea', required: false },
            { id: 'escalationProtocol',       label: 'Escalation Protocol in Place',type: 'checkbox', required: false },
        ],
    },
    // 9 ─ Logistics & Shipping
    {
        id: 'sec-logistics',
        name: 'Logistics & Shipping',
        icon: 'utility:truck',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'coldChainCapable',         label: 'Cold Chain Capable',          type: 'checkbox', required: false },
            { id: 'preferredCourier',         label: 'Preferred Courier',           type: 'text',     required: false },
            { id: 'logisticsRouteFinalized',  label: 'Logistics Route Finalized',   type: 'checkbox', required: false },
            { id: 'testShipmentCompleted',    label: 'Test Shipment Completed',     type: 'checkbox', required: false },
        ],
    },
    // 10 ─ Testing & Validation
    {
        id: 'sec-testing',
        name: 'Testing & Validation',
        icon: 'utility:metrics',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'validationStatus', label: 'Validation Status', type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Progress', 'Passed', 'Failed']) },
            { id: 'validationDate',   label: 'Validation Date',   type: 'date',     required: false },
            { id: 'validationNotes',  label: 'Validation Notes',  type: 'textarea', required: false },
        ],
    },
    // 11 ─ System Access & Configuration
    {
        id: 'sec-system',
        name: 'System Access & Configuration',
        icon: 'utility:connected_apps',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'ehrSystem',                  label: 'EHR System',                   type: 'picklist', required: false, options: mkOpts(['Epic', 'Cerner', 'Meditech', 'Allscripts', 'Other']) },
            { id: 'remsEnrolled',               label: 'REMS Enrolled',                type: 'checkbox', required: false },
            { id: 'orderingAccessConfigured',   label: 'Ordering Access Configured',   type: 'checkbox', required: false },
        ],
    },
    // 12 ─ Documentation & SOPs
    {
        id: 'sec-documentation',
        name: 'Documentation & SOPs',
        icon: 'utility:file',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'sopVersion',               label: 'SOP Version',               type: 'text',     required: false },
            { id: 'documentPackageUploaded',  label: 'Document Package Uploaded', type: 'checkbox', required: false },
            { id: 'documentRepositoryLink',   label: 'Document Repository Link',  type: 'text',     required: false },
        ],
    },
    // 13 ─ Training & Education  (Apheresis + Infusion)
    {
        id: 'sec-training',
        name: 'Training & Education',
        icon: 'utility:education',
        applicability: APH_INF,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'trainingPlanApproved',         label: 'Training Plan Approved',          type: 'checkbox', required: false },
            { id: 'trainingCompletionDate',        label: 'Training Completion Date',        type: 'date',     required: false },
            { id: 'clinicalTeamTrainingDone',      label: 'Clinical Team Training Done',     type: 'checkbox', required: false },
            { id: 'pharmacyHandlingCompetency',    label: 'Pharmacy Handling Competency',    type: 'checkbox', required: false, applicability: INF_ONLY },
            { id: 'avgAssessmentScore',            label: 'Avg Assessment Score (%)',        type: 'number',   required: false },
        ],
    },
    // 14 ─ Certification & Readiness
    {
        id: 'sec-certification',
        name: 'Certification & Readiness',
        icon: 'utility:ribbon',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'certificationStatus',          label: 'Certification Status',            type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Review', 'Certified', 'Denied', 'Suspended']) },
            { id: 'certificationDate',            label: 'Certification Date',              type: 'date',     required: false },
            { id: 'activationCommitteeSignoff',   label: 'Activation Committee Sign-off',   type: 'checkbox', required: false },
        ],
    },
    // 15 ─ Payer & Access  (Infusion only, Commercial only)
    {
        id: 'sec-payer',
        name: 'Payer & Access',
        icon: 'utility:money',
        applicability: INF_ONLY,
        pathwayApplicability: 'Commercial',
        fields: [
            { id: 'payerMixProfile',        label: 'Payer Mix Profile',         type: 'picklist', required: false, options: mkOpts(['Predominantly Medicare', 'Mixed Commercial', 'Predominantly Medicaid', 'Academic/Self-Pay']) },
            { id: 'priorAuthReady',         label: 'Prior Auth Ready',          type: 'checkbox', required: false },
            { id: 'payerAssessmentComplete',label: 'Payer Assessment Complete', type: 'checkbox', required: false },
            { id: 'accessGoLiveReady',      label: 'Access Go-Live Ready',      type: 'checkbox', required: false },
        ],
    },
    // 16 ─ Coding & Revenue  (Infusion only, Commercial only)
    {
        id: 'sec-coding',
        name: 'Coding & Revenue',
        icon: 'utility:currency',
        applicability: INF_ONLY,
        pathwayApplicability: 'Commercial',
        fields: [
            { id: 'jCodeConfigured',      label: 'J-Code Configured',       type: 'checkbox', required: false },
            { id: 'billingEducationDate', label: 'Billing Education Date',   type: 'date',     required: false },
            { id: 'revenueCycleNotes',    label: 'Revenue Cycle Notes',      type: 'textarea', required: false },
        ],
    },
    // 17 ─ HUB & Patient Support  (Infusion only)
    {
        id: 'sec-hub',
        name: 'HUB & Patient Support',
        icon: 'utility:heart',
        applicability: INF_ONLY,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'hubIntegrationStatus',   label: 'HUB Integration Status',    type: 'picklist', required: false, options: mkOpts(['Not Started', 'In Progress', 'Test Passed', 'Live']) },
            { id: 'hubContact',             label: 'HUB Contact',               type: 'text',     required: false },
            { id: 'patientServicesEnrolled',label: 'Patient Services Enrolled', type: 'checkbox', required: false },
            { id: 'hubIntegrationTestDone', label: 'HUB Integration Test Done', type: 'checkbox', required: false },
        ],
    },
    // 18 ─ Patient Journey & Scheduling  (Apheresis + Infusion)
    {
        id: 'sec-patient-journey',
        name: 'Patient Journey & Scheduling',
        icon: 'utility:journey_map',
        applicability: APH_INF,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'schedulingSystem',   label: 'Scheduling System',     type: 'text',     required: false },
            { id: 'avgWaitDays',        label: 'Avg Wait Days',          type: 'number',   required: false },
            { id: 'firstPatientApproved',label: 'First Patient Approved',type: 'checkbox', required: false },
            { id: 'firstInfusionDate',  label: 'First Infusion Date',    type: 'date',     required: false, applicability: INF_ONLY },
        ],
    },
    // 19 ─ Clinical Outcomes & Safety  (Apheresis + Infusion)
    {
        id: 'sec-clinical-outcomes',
        name: 'Clinical Outcomes & Safety',
        icon: 'utility:hospital',
        applicability: APH_INF,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'crsTracking',                  label: 'CRS Tracking Active',             type: 'checkbox', required: false },
            { id: 'iCANSTracking',                label: 'ICANS Tracking Active',            type: 'checkbox', required: false },
            { id: 'saeReportingProcess',          label: 'SAE Reporting Process Active',     type: 'checkbox', required: false },
            { id: 'payerAuthFinancialClearance',  label: 'Payer Auth / Financial Clearance', type: 'checkbox', required: false, applicability: INF_ONLY },
        ],
    },
    // 20 ─ Performance & Metrics
    {
        id: 'sec-performance',
        name: 'Performance & Metrics',
        icon: 'utility:chart',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'lastReviewDate',           label: 'Last Review Date',          type: 'date',   required: false },
            { id: 'onTimeDeliveryPct',        label: 'On-Time Delivery %',        type: 'number', required: false },
            { id: 'patientSatisfactionScore', label: 'Patient Satisfaction Score',type: 'number', required: false },
            { id: 'completionPercentage',     label: 'Overall Completion %',      type: 'number', required: false },
        ],
    },
    // 21 ─ Long-term Follow-up  (Apheresis + Infusion)
    {
        id: 'sec-ltfu',
        name: 'Long-term Follow-up',
        icon: 'utility:date_time',
        applicability: APH_INF,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'ltfuProcessLive',          label: 'LTFU Process Live',                 type: 'checkbox', required: false },
            { id: 'registryEnrollmentCount',  label: 'Registry Enrollment Count',         type: 'number',   required: false },
            { id: 'annualRecertDueDate',      label: 'Annual Recertification Due Date',   type: 'date',     required: false },
        ],
    },
    // 22 ─ Decision & Rationale
    {
        id: 'sec-decision',
        name: 'Decision & Rationale',
        icon: 'utility:decision',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'finalDecision',  label: 'Final Decision',  type: 'picklist', required: false, options: mkOpts(['Pending', 'Go', 'No-Go', 'On Hold', 'Deferred']) },
            { id: 'decisionDate',   label: 'Decision Date',   type: 'date',     required: false },
            { id: 'decisionNotes',  label: 'Decision Notes',  type: 'textarea', required: false },
        ],
    },
    // 23 ─ Strategy & Market
    {
        id: 'sec-strategy',
        name: 'Strategy & Market',
        icon: 'utility:strategy',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'strategicTier',          label: 'Strategic Tier',          type: 'picklist', required: false, options: mkOpts(['Tier 1 - Priority', 'Tier 2 - Standard', 'Tier 3 - Emerging']) },
            { id: 'marketPriority',         label: 'Market Priority',         type: 'picklist', required: false, options: mkOpts(['High', 'Medium', 'Low']) },
            { id: 'referralCatchmentArea',  label: 'Referral Catchment Area', type: 'text',     required: false },
        ],
    },
    // 24 ─ Audit & Monitoring
    {
        id: 'sec-audit',
        name: 'Audit & Monitoring',
        icon: 'utility:audit',
        applicability: ALL_SITES,
        pathwayApplicability: 'Both',
        fields: [
            { id: 'lastAuditDate',    label: 'Last Audit Date', type: 'date',     required: false },
            { id: 'nextAuditDate',    label: 'Next Audit Date', type: 'date',     required: false },
            { id: 'auditFindings',    label: 'Audit Findings',  type: 'textarea', required: false },
            { id: 'playbookUpdated',  label: 'Playbook Updated',type: 'checkbox', required: false },
        ],
    },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default class CgtSiteOnboardingForm extends NavigationMixin(LightningElement) {

    /** CGT_Site__c record Id (from record page). */
    @api recordId;

    @track _siteType          = 'Infusion Site';   // demo default
    @track _pathway           = 'Commercial';       // commercial-first default
    @track _fieldValues       = {};
    @track _expandedSections  = { 'sec-identity': true };
    @track _isSaving          = false;
    @track _toast             = { show: false };

    // ── Lifecycle ─────────────────────────────────────────────────────────────

    connectedCallback() {
        this._initFieldValues();
        // Demo mode guard: no Apex call needed; local state drives everything.
    }

    _initFieldValues() {
        const vals = {};
        SECTION_SCHEMA.forEach(sec => {
            sec.fields.forEach(fld => {
                vals[fld.id] = fld.type === 'checkbox' ? false : '';
            });
        });
        // Pre-populate the identity dropdowns so the toolbar badges are reflected.
        vals['siteType'] = this._siteType;
        vals['pathway']  = this._pathway;
        this._fieldValues = vals;
    }

    // ── Computed getters ──────────────────────────────────────────────────────

    /**
     * Returns a fully-resolved, filtered and enriched array of sections
     * for the current siteType / pathway state.
     */
    get sections() {
        const siteType        = this._siteType;
        const pathway         = this._pathway;
        const fieldValues     = this._fieldValues;
        const expandedSecs    = this._expandedSections;

        return SECTION_SCHEMA
            .filter(sec => {
                const siteOk = sec.applicability.includes(siteType);
                const pathOk = sec.pathwayApplicability === 'Both' || sec.pathwayApplicability === pathway;
                return siteOk && pathOk;
            })
            .map(sec => {
                // ── visible fields after field-level filtering
                const fields = sec.fields
                    .filter(fld => {
                        const fldApp  = fld.applicability  || sec.applicability;
                        const fldPath = fld.pathwayApplicability || 'Both';
                        return fldApp.includes(siteType) &&
                               (fldPath === 'Both' || fldPath === pathway);
                    })
                    .map(fld => {
                        const raw   = fieldValues[fld.id];
                        const value = raw !== undefined ? raw : (fld.type === 'checkbox' ? false : '');
                        return {
                            id:          fld.id,
                            label:       fld.label,
                            type:        fld.type,
                            required:    fld.required,
                            options:     fld.options,
                            value,
                            isText:      fld.type === 'text',
                            isPicklist:  fld.type === 'picklist',
                            isDate:      fld.type === 'date',
                            isCheckbox:  fld.type === 'checkbox',
                            isNumber:    fld.type === 'number',
                            isTextarea:  fld.type === 'textarea',
                            isCurrency:  fld.type === 'currency',
                        };
                    });

                // ── completion metrics
                const completedCount = fields.reduce((n, fld) => {
                    if (fld.type === 'checkbox') return fld.value === true ? n + 1 : n;
                    return (fld.value !== '' && fld.value !== null && fld.value !== undefined) ? n + 1 : n;
                }, 0);
                const totalFields   = fields.length;
                const completionPct = totalFields > 0 ? Math.round((completedCount / totalFields) * 100) : 0;

                let badgeClass = 'completion-badge';
                if      (completionPct === 100) { badgeClass += ' completion-badge--complete'; }
                else if (completionPct  >    0) { badgeClass += ' completion-badge--partial';  }
                else                            { badgeClass += ' completion-badge--empty';    }

                const isExpanded = !!expandedSecs[sec.id];

                return {
                    id:                   sec.id,
                    name:                 sec.name,
                    icon:                 sec.icon,
                    fields,
                    completedCount,
                    totalFields,
                    completionLabel:      `${completedCount}/${totalFields} complete`,
                    completionPct,
                    badgeClass,
                    isExpanded,
                    chevronIcon:          isExpanded ? 'utility:chevronup' : 'utility:chevrondown',
                    hasNoApplicableFields: fields.length === 0,
                    hasApplicableFields:   fields.length > 0,
                };
            });
    }

    get overallCompletionPct() {
        const secs = this.sections;
        if (!secs.length) return 0;
        return Math.round(secs.reduce((sum, s) => sum + s.completionPct, 0) / secs.length);
    }

    get overallProgressLabel() {
        return `${this.overallCompletionPct}% Complete`;
    }

    get progressBarStyle() {
        return `width: ${this.overallCompletionPct}%;`;
    }

    /** Show the Submit button only once at least one section is over 50 % done. */
    get showSubmitForApproval() {
        return this.sections.some(sec => sec.completionPct > 50);
    }

    get siteTypeBadgeClass() {
        const map = {
            'Supply Site':    'site-badge site-badge--supply',
            'Apheresis Site': 'site-badge site-badge--apheresis',
            'Infusion Site':  'site-badge site-badge--infusion',
        };
        return map[this._siteType] || 'site-badge';
    }

    get pathwayBadgeClass() {
        return this._pathway === 'Commercial'
            ? 'pathway-badge pathway-badge--commercial'
            : 'pathway-badge pathway-badge--clinical';
    }

    // ── Event handlers ────────────────────────────────────────────────────────

    handleExpandAll() {
        const expanded = {};
        SECTION_SCHEMA.forEach(sec => { expanded[sec.id] = true; });
        this._expandedSections = expanded;
    }

    handleCollapseAll() {
        this._expandedSections = {};
    }

    toggleSection(event) {
        const id      = event.currentTarget.dataset.sectionId;
        const current = !!this._expandedSections[id];
        this._expandedSections = { ...this._expandedSections, [id]: !current };
    }

    handleFieldChange(event) {
        const fieldId    = event.target.dataset.fieldId;
        const isCheckbox = event.detail.checked !== undefined;
        const value      = isCheckbox ? event.detail.checked : event.detail.value;

        this._fieldValues = { ...this._fieldValues, [fieldId]: value };

        // Identity section drives the global filter state.
        if (fieldId === 'siteType') { this._siteType = value; }
        if (fieldId === 'pathway')  { this._pathway  = value; }
    }

    handleSave() {
        this._isSaving = true;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this._isSaving = false;
            this._showToast('Saved', 'Site onboarding form saved successfully.', 'success');
        }, 500);
    }

    handleSubmitForApproval() {
        this._showToast('Submitted', 'Site onboarding form has been submitted for approval.', 'success');
    }

    handleCancel() {
        if (this.recordId) {
            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: { recordId: this.recordId, actionName: 'view' },
            });
        }
    }

    dismissToast() {
        this._toast = { show: false };
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    _showToast(title, message, variant) {
        // Platform toast (works inside Salesforce).
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
        // In-component fallback toast for demo / LWR contexts.
        this._toast = {
            show:     true,
            title,
            message,
            variant,
            cssClass: `custom-toast custom-toast--${variant}`,
        };
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => { this._toast = { show: false }; }, 3500);
    }
}

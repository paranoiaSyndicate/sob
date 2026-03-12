import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

// ─── Static Milestone Data ────────────────────────────────────────────────────

const MILESTONE_DATA = [
    // Group 1: Site Qualification
    { id: 'ms-1-1', name: 'Site candidate created', groupId: 'g1', uiSection: 'Identity',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Approved', targetDate: '2024-01-15', owner: 'J. Martinez' },
    { id: 'ms-1-2', name: 'Clinical leadership identified', groupId: 'g1', uiSection: 'People & Governance',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Approved', targetDate: '2024-01-22', owner: 'K. Patel' },
    { id: 'ms-1-3', name: 'Capability checklist completed', groupId: 'g1', uiSection: 'Capacity & Infrastructure',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Approved', targetDate: '2024-02-01', owner: 'J. Martinez' },
    { id: 'ms-1-4', name: 'Internal go/no-go decision', groupId: 'g1', uiSection: 'People & Governance',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Approved', targetDate: '2024-02-10', owner: 'T. Williams' },

    // Group 2: Contracting & QA
    { id: 'ms-2-1', name: 'Pre-contract / CTA activities initiated', groupId: 'g2', uiSection: 'Contracts & Agreements',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Clinical',
      status: 'Approved', targetDate: '2024-03-01', owner: 'L. Chen' },
    { id: 'ms-2-2', name: 'MSA negotiation in progress', groupId: 'g2', uiSection: 'Contracts & Agreements',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Commercial',
      status: 'Approved', targetDate: '2024-03-15', owner: 'L. Chen' },
    { id: 'ms-2-3', name: 'Quality agreement finalized', groupId: 'g2', uiSection: 'Quality & Compliance',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'In Progress', targetDate: '2024-04-01', owner: 'R. Singh' },
    { id: 'ms-2-4', name: 'All contracts executed', groupId: 'g2', uiSection: 'Contracts & Agreements',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'In Progress', targetDate: '2024-04-15', owner: 'L. Chen' },

    // Group 3: Operational Setup
    { id: 'ms-3-1', name: 'Workflow mapping completed', groupId: 'g3', uiSection: 'Capacity & Infrastructure',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Approved', targetDate: '2024-04-01', owner: 'M. Thompson' },
    { id: 'ms-3-2', name: 'Logistics route design finalized', groupId: 'g3', uiSection: 'Capacity & Infrastructure',
      applicability: ['Supply', 'Apheresis'], pathwayApplicability: 'Both',
      status: 'In Progress', targetDate: '2024-04-20', owner: 'M. Thompson' },
    { id: 'ms-3-3', name: 'Test shipment / dry run completed', groupId: 'g3', uiSection: 'Capacity & Infrastructure',
      applicability: ['Supply', 'Apheresis'], pathwayApplicability: 'Both',
      status: 'Pending Approval', targetDate: '2024-05-01', owner: 'D. Nakamura' },
    { id: 'ms-3-4', name: 'Ordering & scheduling access configured', groupId: 'g3', uiSection: 'Capacity & Infrastructure',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'Not Started', targetDate: '2024-05-15', owner: 'Unassigned' },
    { id: 'ms-3-5', name: 'Site documentation package uploaded', groupId: 'g3', uiSection: 'Quality & Compliance',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-05-20', owner: 'Unassigned' },

    // Group 4: Training & Certification
    { id: 'ms-4-1', name: 'Training plan approved', groupId: 'g4', uiSection: 'Training & Education',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'In Progress', targetDate: '2024-05-01', owner: 'S. Okonkwo' },
    { id: 'ms-4-2', name: 'Clinical team training completed', groupId: 'g4', uiSection: 'Training & Education',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Blocked', targetDate: '2024-05-15', owner: 'S. Okonkwo' },
    { id: 'ms-4-3', name: 'Pharmacy handling competency verified', groupId: 'g4', uiSection: 'Training & Education',
      applicability: ['Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-06-01', owner: 'Unassigned' },
    { id: 'ms-4-4', name: 'Coordinator / ops training completed', groupId: 'g4', uiSection: 'Training & Education',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-06-10', owner: 'Unassigned' },
    { id: 'ms-4-5', name: 'Site certification decision', groupId: 'g4', uiSection: 'Certification & Readiness',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-06-20', owner: 'Unassigned' },

    // Group 5: Access Readiness
    { id: 'ms-5-1', name: 'Payer mix and pathway assessment', groupId: 'g5', uiSection: 'Payer & Access',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'In Progress', targetDate: '2024-05-15', owner: 'C. Reyes' },
    { id: 'ms-5-2', name: 'Coding & billing education completed', groupId: 'g5', uiSection: 'Coding & Revenue',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'Not Started', targetDate: '2024-06-01', owner: 'Unassigned' },
    { id: 'ms-5-3', name: 'HUB / patient support integration test', groupId: 'g5', uiSection: 'Payer & Access',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'Blocked', targetDate: '2024-06-15', owner: 'C. Reyes' },
    { id: 'ms-5-4', name: 'Access go-live ready', groupId: 'g5', uiSection: 'Certification & Readiness',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'Not Started', targetDate: '2024-07-01', owner: 'Unassigned' },

    // Group 6: Activation & First Patient
    { id: 'ms-6-1', name: 'Site activation committee sign-off', groupId: 'g6', uiSection: 'Certification & Readiness',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-07-01', owner: 'Unassigned' },
    { id: 'ms-6-2', name: 'First eligible patient approved', groupId: 'g6', uiSection: 'People & Governance',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-07-15', owner: 'Unassigned' },
    { id: 'ms-6-3', name: 'Payer authorization & financial clearance', groupId: 'g6', uiSection: 'Payer & Access',
      applicability: ['Infusion'], pathwayApplicability: 'Commercial',
      status: 'Not Started', targetDate: '2024-07-20', owner: 'Unassigned' },
    { id: 'ms-6-4', name: 'Manufacturing slot & logistics confirmed', groupId: 'g6', uiSection: 'Capacity & Infrastructure',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-08-01', owner: 'Unassigned' },
    { id: 'ms-6-5', name: 'First infusion completed and reviewed', groupId: 'g6', uiSection: 'Certification & Readiness',
      applicability: ['Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-08-20', owner: 'Unassigned' },

    // Group 7: Ongoing Performance
    { id: 'ms-7-1', name: 'LTFU and registry process live', groupId: 'g7', uiSection: 'Quality & Compliance',
      applicability: ['Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-09-01', owner: 'Unassigned' },
    { id: 'ms-7-2', name: 'Quarterly site performance review', groupId: 'g7', uiSection: 'Performance & Metrics',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2024-11-01', owner: 'Unassigned' },
    { id: 'ms-7-3', name: 'Annual re-certification audit', groupId: 'g7', uiSection: 'Certification & Readiness',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2025-02-01', owner: 'Unassigned' },
    { id: 'ms-7-4', name: 'Playbook and tools updated', groupId: 'g7', uiSection: 'Performance & Metrics',
      applicability: ['Supply', 'Apheresis', 'Infusion'], pathwayApplicability: 'Both',
      status: 'Not Started', targetDate: '2025-03-01', owner: 'Unassigned' },
];

const MILESTONE_GROUPS_META = [
    { id: 'g1', name: 'Site Qualification',           icon: 'standard:location', sortOrder: 1 },
    { id: 'g2', name: 'Contracting & QA',             icon: 'standard:contract', sortOrder: 2 },
    { id: 'g3', name: 'Operational Setup',            icon: 'standard:setup_assistant', sortOrder: 3 },
    { id: 'g4', name: 'Training & Certification',     icon: 'standard:education', sortOrder: 4 },
    { id: 'g5', name: 'Access Readiness',             icon: 'standard:account', sortOrder: 5 },
    { id: 'g6', name: 'Activation & First Patient',   icon: 'standard:goals', sortOrder: 6 },
    { id: 'g7', name: 'Ongoing Performance',          icon: 'standard:metrics', sortOrder: 7 },
];

const MOCK_SITES = [
    { id: 's1', name: "Boston Children's Hospital – Therapeutic Apheresis Unit", siteType: 'Apheresis', pathway: 'Clinical' },
    { id: 's2', name: 'Memorial Sloan Kettering Cancer Center',                   siteType: 'Infusion',  pathway: 'Clinical' },
    { id: 's3', name: 'Dana-Farber Cancer Institute',                             siteType: 'Infusion',  pathway: 'Commercial' },
    { id: 's4', name: 'Advanced BioProcessing Corp',                              siteType: 'Supply',    pathway: 'Commercial' },
    { id: 's5', name: 'Johns Hopkins Cell Therapy Center',                        siteType: 'Infusion',  pathway: 'Both' },
    { id: 's6', name: 'Seattle Cancer Care Alliance',                             siteType: 'Apheresis', pathway: 'Clinical' },
    { id: 's7', name: 'Mayo Clinic CAR-T Center',                                 siteType: 'Infusion',  pathway: 'Commercial' },
    { id: 's8', name: 'BioTech Manufacturing West',                               siteType: 'Supply',    pathway: 'Clinical' },
];

// ─── Section Field Definitions ────────────────────────────────────────────────

const SECTION_DEFINITIONS = {
    'Identity': {
        icon: 'utility:identity',
        fields: [
            { id: 'siteName',     label: 'Site Name',           type: 'text',     required: true  },
            { id: 'siteType',     label: 'Site Type',           type: 'picklist', required: true,
              options: [{ label: 'Supply', value: 'Supply' }, { label: 'Apheresis', value: 'Apheresis' }, { label: 'Infusion', value: 'Infusion' }] },
            { id: 'region',       label: 'Region',              type: 'text',     required: false },
            { id: 'npiNumber',    label: 'NPI Number',          type: 'text',     required: false },
        ]
    },
    'People & Governance': {
        icon: 'utility:people',
        fields: [
            { id: 'principalInvestigator', label: 'Principal Investigator', type: 'text', required: true },
            { id: 'cgtCoordinator',        label: 'CGT Coordinator',        type: 'text', required: false },
            { id: 'pharmacyLead',          label: 'Pharmacy Lead',          type: 'text', required: false },
            { id: 'governanceApproved',    label: 'Governance Approved',    type: 'boolean', required: false },
        ]
    },
    'Capacity & Infrastructure': {
        icon: 'utility:settings',
        fields: [
            { id: 'cleanRoomAvailable',  label: 'Clean Room Available',    type: 'boolean', required: false },
            { id: 'storageCapacity',     label: 'Storage Capacity (units)', type: 'text',   required: false },
            { id: 'infrastructureNotes', label: 'Infrastructure Notes',    type: 'textarea', required: false },
            { id: 'lastAuditDate',       label: 'Last Audit Date',         type: 'date',    required: false },
        ]
    },
    'Contracts & Agreements': {
        icon: 'utility:record',
        fields: [
            { id: 'msaSigned',      label: 'MSA Signed',         type: 'boolean', required: false },
            { id: 'msaSignedDate',  label: 'MSA Signed Date',    type: 'date',    required: false },
            { id: 'ctaStatus',      label: 'CTA Status',         type: 'picklist', required: false,
              options: [{ label: 'Not Started', value: 'Not Started' }, { label: 'In Review', value: 'In Review' }, { label: 'Executed', value: 'Executed' }] },
            { id: 'contractNotes',  label: 'Contract Notes',     type: 'textarea', required: false },
        ]
    },
    'Quality & Compliance': {
        icon: 'utility:check',
        fields: [
            { id: 'qaStatus',       label: 'QA Status',          type: 'picklist', required: true,
              options: [{ label: 'Pending', value: 'Pending' }, { label: 'Approved', value: 'Approved' }, { label: 'Conditional', value: 'Conditional' }] },
            { id: 'lastInspection', label: 'Last Inspection Date', type: 'date',  required: false },
            { id: 'deviations',     label: 'Open Deviations',    type: 'text',    required: false },
            { id: 'complianceNotes', label: 'Compliance Notes',  type: 'textarea', required: false },
        ]
    },
    'Training & Education': {
        icon: 'utility:education',
        fields: [
            { id: 'trainingPlanApproved',   label: 'Training Plan Approved',  type: 'boolean', required: false },
            { id: 'trainingCompletionDate', label: 'Training Completion Date', type: 'date',   required: false },
            { id: 'trainingScore',          label: 'Avg. Assessment Score (%)', type: 'text',  required: false },
            { id: 'trainingNotes',          label: 'Training Notes',          type: 'textarea', required: false },
        ]
    },
    'Certification & Readiness': {
        icon: 'utility:approval',
        fields: [
            { id: 'certificationStatus', label: 'Certification Status', type: 'picklist', required: true,
              options: [{ label: 'Not Started', value: 'Not Started' }, { label: 'In Review', value: 'In Review' }, { label: 'Certified', value: 'Certified' }, { label: 'Denied', value: 'Denied' }] },
            { id: 'certificationDate',   label: 'Certification Date',   type: 'date',     required: false },
            { id: 'readinessScore',      label: 'Readiness Score (0–100)', type: 'text',  required: false },
            { id: 'readinessNotes',      label: 'Readiness Notes',      type: 'textarea', required: false },
        ]
    },
    'Payer & Access': {
        icon: 'utility:moneybag',
        fields: [
            { id: 'payerMixProfile',      label: 'Payer Mix Profile',         type: 'text',    required: false },
            { id: 'priorAuthProcess',     label: 'Prior Auth Process Ready',  type: 'boolean', required: false },
            { id: 'hubIntegrationStatus', label: 'HUB Integration Status',    type: 'picklist', required: false,
              options: [{ label: 'Not Started', value: 'Not Started' }, { label: 'In Progress', value: 'In Progress' }, { label: 'Complete', value: 'Complete' }] },
            { id: 'accessNotes',          label: 'Access Notes',              type: 'textarea', required: false },
        ]
    },
    'Coding & Revenue': {
        icon: 'utility:currency',
        fields: [
            { id: 'jCodeConfigured',    label: 'J-Code Configured',         type: 'boolean', required: false },
            { id: 'billingEducationDate', label: 'Billing Education Date',  type: 'date',    required: false },
            { id: 'revenueNotes',       label: 'Revenue Cycle Notes',       type: 'textarea', required: false },
        ]
    },
    'Performance & Metrics': {
        icon: 'utility:metrics',
        fields: [
            { id: 'lastReviewDate',    label: 'Last Review Date',         type: 'date',    required: false },
            { id: 'onTimeDeliveryPct', label: 'On-Time Delivery %',       type: 'text',    required: false },
            { id: 'patientSatisfaction', label: 'Patient Satisfaction Score', type: 'text', required: false },
            { id: 'performanceNotes',  label: 'Performance Notes',        type: 'textarea', required: false },
        ]
    },
};

// ─── Badge Helpers ────────────────────────────────────────────────────────────

function getBadgeClass(status) {
    const map = {
        'Not Started':      'badge badge-not-started',
        'In Progress':      'badge badge-in-progress',
        'Pending Approval': 'badge badge-pending',
        'Approved':         'badge badge-approved',
        'Blocked':          'badge badge-blocked',
    };
    return map[status] || 'badge badge-not-started';
}

function getRowClass(status) {
    const base = 'milestone-row';
    if (status === 'Approved')         return `${base} milestone-row--approved`;
    if (status === 'Blocked')          return `${base} milestone-row--blocked`;
    if (status === 'In Progress')      return `${base} milestone-row--in-progress`;
    if (status === 'Pending Approval') return `${base} milestone-row--pending`;
    return base;
}

function computeCompletionPct(milestones) {
    if (!milestones || milestones.length === 0) return 0;
    const done = milestones.filter(m => m.status === 'Approved').length;
    return Math.round((done / milestones.length) * 100);
}

function buildSectionsForMilestone(milestone) {
    const primarySection = milestone.uiSection;
    const allSectionNames = Object.keys(SECTION_DEFINITIONS);
    // Put primary section first, then remaining
    const ordered = [primarySection, ...allSectionNames.filter(s => s !== primarySection)];

    return ordered.map((sectionName, idx) => {
        const def = SECTION_DEFINITIONS[sectionName];
        const fields = def.fields.map(f => {
            const value = f.type === 'boolean' ? false : '';
            return {
                id: f.id,
                label: f.label,
                type: f.type,
                value,
                required: f.required || false,
                options: f.options || [],
                isText:     f.type === 'text',
                isPicklist: f.type === 'picklist',
                isDate:     f.type === 'date',
                isBoolean:  f.type === 'boolean',
                isTextarea: f.type === 'textarea',
            };
        });

        const filledCount = fields.filter(f => {
            if (f.isBoolean) return f.value === true;
            return f.value !== '' && f.value !== null && f.value !== undefined;
        }).length;

        const completionPct = fields.length > 0 ? Math.round((filledCount / fields.length) * 100) : 0;

        return {
            id: `sec-${idx}-${milestone.id}`,
            name: sectionName,
            icon: def.icon,
            isExpanded: idx === 0,
            completionPct,
            completionLabel: `${completionPct}%`,
            chevronIcon: idx === 0 ? 'utility:chevrondown' : 'utility:chevronright',
            fields,
        };
    });
}

// ─── Component ────────────────────────────────────────────────────────────────

export default class CgtMilestoneTracker extends NavigationMixin(LightningElement) {

    @track selectedSiteType = 'All';
    @track selectedPathway = 'All';
    @track selectedSiteId = MOCK_SITES[0].id;
    @track _expandedGroups = { g1: true };
    @track _milestoneStatuses = {};
    @track _milestoneOwners = {};
    @track _milestoneDates = {};
    @track showDetailModal = false;
    @track selectedMilestone = null;
    @track showToast = false;
    @track toastMessage = '';
    @track toastVariant = 'success';

    connectedCallback() {
        // Pre-populate local state from MILESTONE_DATA
        MILESTONE_DATA.forEach(m => {
            this._milestoneStatuses[m.id] = m.status;
            this._milestoneOwners[m.id]   = m.owner;
            this._milestoneDates[m.id]    = m.targetDate;
        });
    }

    // ── Options ──────────────────────────────────────────────────────────────

    get siteTypeOptions() {
        return [
            { label: 'All Types',  value: 'All' },
            { label: 'Supply',     value: 'Supply' },
            { label: 'Apheresis',  value: 'Apheresis' },
            { label: 'Infusion',   value: 'Infusion' },
        ];
    }

    get pathwayOptions() {
        return [
            { label: 'All Pathways', value: 'All' },
            { label: 'Clinical',     value: 'Clinical' },
            { label: 'Commercial',   value: 'Commercial' },
        ];
    }

    get siteOptions() {
        return MOCK_SITES
            .filter(s => {
                if (this.selectedSiteType !== 'All' && s.siteType !== this.selectedSiteType) return false;
                if (this.selectedPathway !== 'All' && s.pathway !== 'Both' && s.pathway !== this.selectedPathway) return false;
                return true;
            })
            .map(s => ({ label: s.name, value: s.id }));
    }

    get statusOptions() {
        return [
            { label: 'Not Started',      value: 'Not Started' },
            { label: 'In Progress',      value: 'In Progress' },
            { label: 'Pending Approval', value: 'Pending Approval' },
            { label: 'Approved',         value: 'Approved' },
            { label: 'Blocked',          value: 'Blocked' },
        ];
    }

    // ── Filtered Milestone List ──────────────────────────────────────────────

    get _filteredMilestones() {
        const site = MOCK_SITES.find(s => s.id === this.selectedSiteId);
        const siteType = site ? site.siteType : null;

        return MILESTONE_DATA.filter(m => {
            if (siteType && !m.applicability.includes(siteType)) return false;
            const pathway = this.selectedPathway;
            if (pathway !== 'All') {
                if (m.pathwayApplicability !== 'Both' && m.pathwayApplicability !== pathway) return false;
            }
            return true;
        }).map(m => ({
            ...m,
            status:     this._milestoneStatuses[m.id] || m.status,
            owner:      this._milestoneOwners[m.id]   || m.owner,
            targetDate: this._milestoneDates[m.id]    || m.targetDate,
        }));
    }

    // ── Milestone Groups ─────────────────────────────────────────────────────

    get milestoneGroups() {
        const filtered = this._filteredMilestones;
        return MILESTONE_GROUPS_META.map(grpMeta => {
            const milestones = filtered
                .filter(m => m.groupId === grpMeta.id)
                .map(m => ({
                    ...m,
                    badgeClass: getBadgeClass(m.status),
                    rowClass:   getRowClass(m.status),
                }));

            if (milestones.length === 0) return null;

            const completionPct = computeCompletionPct(milestones);
            const isExpanded = !!this._expandedGroups[grpMeta.id];

            const blockedCount  = milestones.filter(m => m.status === 'Blocked').length;
            const inProgCount   = milestones.filter(m => m.status === 'In Progress' || m.status === 'Pending Approval').length;
            const approvedCount = milestones.filter(m => m.status === 'Approved').length;

            let statusLabel, statusBadgeClass;
            if (blockedCount > 0) {
                statusLabel = `${blockedCount} Blocked`;
                statusBadgeClass = 'badge badge-blocked';
            } else if (approvedCount === milestones.length) {
                statusLabel = 'Complete';
                statusBadgeClass = 'badge badge-approved';
            } else if (inProgCount > 0) {
                statusLabel = 'In Progress';
                statusBadgeClass = 'badge badge-in-progress';
            } else {
                statusLabel = 'Not Started';
                statusBadgeClass = 'badge badge-not-started';
            }

            return {
                id:             grpMeta.id,
                name:           grpMeta.name,
                icon:           grpMeta.icon,
                isExpanded,
                milestoneCount: milestones.length,
                completionPct,
                completionLabel: `${completionPct}%`,
                statusLabel,
                statusBadgeClass,
                chevronIcon:    isExpanded ? 'utility:chevrondown' : 'utility:chevronright',
                milestones,
            };
        }).filter(Boolean);
    }

    // ── Summary Stats ────────────────────────────────────────────────────────

    get summaryStats() {
        const filtered  = this._filteredMilestones;
        const total     = filtered.length;
        const approved  = filtered.filter(m => m.status === 'Approved').length;
        const inProg    = filtered.filter(m => m.status === 'In Progress' || m.status === 'Pending Approval').length;
        const blocked   = filtered.filter(m => m.status === 'Blocked').length;

        return [
            { id: 'total',    value: total,    label: 'Total Milestones', sub: 'For selected site',  cardClass: 'stat-card stat-card--blue' },
            { id: 'approved', value: approved, label: 'Approved',         sub: 'Fully completed',    cardClass: 'stat-card stat-card--green' },
            { id: 'inprog',   value: inProg,   label: 'In Progress',      sub: 'Active or pending',  cardClass: 'stat-card stat-card--orange' },
            { id: 'blocked',  value: blocked,  label: 'Blocked Items',    sub: 'Needs attention',    cardClass: 'stat-card stat-card--red' },
        ];
    }

    get overallProgress() {
        const filtered = this._filteredMilestones;
        if (filtered.length === 0) return 0;
        const done = filtered.filter(m => m.status === 'Approved').length;
        return Math.round((done / filtered.length) * 100);
    }

    get overallProgressLabel() {
        return `${this.overallProgress}% Complete`;
    }

    get showApprovalButton() {
        return this.selectedMilestone &&
               this.selectedMilestone.status === 'In Progress';
    }

    get toastClass() {
        const base = 'slds-notify slds-notify_toast toast-container';
        if (this.toastVariant === 'error')   return `${base} slds-theme_error`;
        if (this.toastVariant === 'warning') return `${base} slds-theme_warning`;
        return `${base} slds-theme_success`;
    }

    get toastIcon() {
        if (this.toastVariant === 'error')   return 'utility:error';
        if (this.toastVariant === 'warning') return 'utility:warning';
        return 'utility:success';
    }

    // ── Event Handlers ───────────────────────────────────────────────────────

    handleSiteTypeChange(event) {
        this.selectedSiteType = event.detail.value;
        // Reset site selection to first matching site
        const options = this.siteOptions;
        if (options.length > 0) {
            this.selectedSiteId = options[0].value;
        }
    }

    handlePathwayChange(event) {
        this.selectedPathway = event.detail.value;
        const options = this.siteOptions;
        if (options.length > 0) {
            this.selectedSiteId = options[0].value;
        }
    }

    handleSiteChange(event) {
        this.selectedSiteId = event.detail.value;
    }

    toggleGroup(event) {
        const groupId = event.currentTarget.dataset.groupId;
        const updated = { ...this._expandedGroups };
        updated[groupId] = !updated[groupId];
        this._expandedGroups = updated;
    }

    openMilestoneDetail(event) {
        const msId = event.currentTarget.dataset.milestoneId;
        const ms = this._filteredMilestones.find(m => m.id === msId);
        if (!ms) return;

        const grpMeta = MILESTONE_GROUPS_META.find(g => g.id === ms.groupId);
        this.selectedMilestone = {
            ...ms,
            groupName: grpMeta ? grpMeta.name : '',
            sections: buildSectionsForMilestone(ms),
        };
        this.showDetailModal = true;
    }

    closeDetailModal() {
        this.showDetailModal = false;
        this.selectedMilestone = null;
    }

    stopPropagation(event) {
        event.stopPropagation();
    }

    toggleSection(event) {
        const secId = event.currentTarget.dataset.sectionId;
        if (!this.selectedMilestone) return;

        const updatedSections = this.selectedMilestone.sections.map(sec => {
            if (sec.id === secId) {
                return {
                    ...sec,
                    isExpanded:  !sec.isExpanded,
                    chevronIcon: !sec.isExpanded ? 'utility:chevrondown' : 'utility:chevronright',
                };
            }
            return sec;
        });
        this.selectedMilestone = { ...this.selectedMilestone, sections: updatedSections };
    }

    handleFieldChange(event) {
        const fieldId   = event.currentTarget.dataset.fieldId;
        const sectionId = event.currentTarget.dataset.sectionId;
        const newValue  = event.target.type === 'checkbox' ? event.target.checked : event.detail.value;

        if (!this.selectedMilestone) return;

        const updatedSections = this.selectedMilestone.sections.map(sec => {
            if (sec.id !== sectionId) return sec;
            const updatedFields = sec.fields.map(f => {
                if (f.id !== fieldId) return f;
                return { ...f, value: newValue };
            });
            const filledCount = updatedFields.filter(f => {
                if (f.isBoolean) return f.value === true;
                return f.value !== '' && f.value !== null && f.value !== undefined;
            }).length;
            const completionPct = updatedFields.length > 0
                ? Math.round((filledCount / updatedFields.length) * 100)
                : 0;
            return { ...sec, fields: updatedFields, completionPct, completionLabel: `${completionPct}%` };
        });
        this.selectedMilestone = { ...this.selectedMilestone, sections: updatedSections };
    }

    handleStatusChange(event) {
        if (!this.selectedMilestone) return;
        this.selectedMilestone = { ...this.selectedMilestone, status: event.detail.value };
    }

    handleTargetDateChange(event) {
        if (!this.selectedMilestone) return;
        this.selectedMilestone = { ...this.selectedMilestone, targetDate: event.detail.value };
    }

    handleOwnerChange(event) {
        if (!this.selectedMilestone) return;
        this.selectedMilestone = { ...this.selectedMilestone, owner: event.detail.value };
    }

    saveMilestone() {
        if (!this.selectedMilestone) return;
        const id = this.selectedMilestone.id;
        const updatedStatuses = { ...this._milestoneStatuses, [id]: this.selectedMilestone.status };
        const updatedOwners   = { ...this._milestoneOwners,   [id]: this.selectedMilestone.owner };
        const updatedDates    = { ...this._milestoneDates,    [id]: this.selectedMilestone.targetDate };
        this._milestoneStatuses = updatedStatuses;
        this._milestoneOwners   = updatedOwners;
        this._milestoneDates    = updatedDates;

        this._showToast('Milestone saved successfully.', 'success');
        this.closeDetailModal();
    }

    submitForApproval() {
        if (!this.selectedMilestone) return;
        const id = this.selectedMilestone.id;
        const updatedStatuses = { ...this._milestoneStatuses, [id]: 'Pending Approval' };
        this._milestoneStatuses = updatedStatuses;
        this.selectedMilestone = { ...this.selectedMilestone, status: 'Pending Approval' };

        this._showToast('Milestone submitted for approval.', 'success');
        this.closeDetailModal();
    }

    dismissToast() {
        this.showToast = false;
    }

    // ── Internal ─────────────────────────────────────────────────────────────

    _showToast(message, variant = 'success') {
        this.toastMessage = message;
        this.toastVariant = variant;
        this.showToast = true;
        // Auto-dismiss after 4 seconds
        setTimeout(() => {
            this.showToast = false;
        }, 4000);
    }
}

import { LightningElement, track } from 'lwc';

// ─── Mock Sites ───────────────────────────────────────────────────────────────

const MOCK_SITES = [
    { id: 's1', name: "Boston Children's Hospital",          siteType: 'Apheresis', pathway: 'Clinical',    status: 'In Progress', activatedMilestones: 18, totalMilestones: 28, daysBlocked: 0 },
    { id: 's2', name: 'Memorial Sloan Kettering',            siteType: 'Infusion',  pathway: 'Clinical',    status: 'Activated',   activatedMilestones: 31, totalMilestones: 31, daysBlocked: 0 },
    { id: 's3', name: 'Dana-Farber Cancer Institute',        siteType: 'Infusion',  pathway: 'Commercial',  status: 'Activated',   activatedMilestones: 31, totalMilestones: 31, daysBlocked: 0 },
    { id: 's4', name: 'Advanced BioProcessing Corp',         siteType: 'Supply',    pathway: 'Commercial',  status: 'In Progress', activatedMilestones: 12, totalMilestones: 20, daysBlocked: 0 },
    { id: 's5', name: 'Johns Hopkins Cell Therapy Center',   siteType: 'Infusion',  pathway: 'Both',        status: 'Blocked',     activatedMilestones: 14, totalMilestones: 31, daysBlocked: 9 },
    { id: 's6', name: 'Seattle Cancer Care Alliance',        siteType: 'Apheresis', pathway: 'Clinical',    status: 'Blocked',     activatedMilestones: 8,  totalMilestones: 28, daysBlocked: 14 },
    { id: 's7', name: 'Mayo Clinic CAR-T Center',            siteType: 'Infusion',  pathway: 'Commercial',  status: 'In Progress', activatedMilestones: 22, totalMilestones: 31, daysBlocked: 0 },
    { id: 's8', name: 'BioTech Manufacturing West',          siteType: 'Supply',    pathway: 'Clinical',    status: 'In Progress', activatedMilestones: 7,  totalMilestones: 20, daysBlocked: 0 },
];

// ─── Phase Definitions ────────────────────────────────────────────────────────

const PHASE_DEFINITIONS = [
    { id: 'g1', name: 'Site Qualification',         icon: 'standard:location',       completedAcrossNetwork: 38, totalAcrossNetwork: 40 },
    { id: 'g2', name: 'Contracting & QA',           icon: 'standard:contract',        completedAcrossNetwork: 28, totalAcrossNetwork: 40 },
    { id: 'g3', name: 'Operational Setup',          icon: 'standard:setup_assistant', completedAcrossNetwork: 20, totalAcrossNetwork: 48 },
    { id: 'g4', name: 'Training & Certification',   icon: 'standard:education',       completedAcrossNetwork: 14, totalAcrossNetwork: 48 },
    { id: 'g5', name: 'Access Readiness',           icon: 'standard:account',         completedAcrossNetwork: 8,  totalAcrossNetwork: 32 },
    { id: 'g6', name: 'Activation & First Patient', icon: 'standard:goals',           completedAcrossNetwork: 10, totalAcrossNetwork: 48 },
    { id: 'g7', name: 'Ongoing Performance',        icon: 'standard:metrics',         completedAcrossNetwork: 2,  totalAcrossNetwork: 32 },
];

// ─── Recent Activity ──────────────────────────────────────────────────────────

const RECENT_ACTIVITY = [
    { id: 'ra1', milestoneName: 'All contracts executed',             siteName: 'Dana-Farber Cancer Institute',  date: '2024-04-10', status: 'Approved' },
    { id: 'ra2', milestoneName: 'Quality agreement finalized',        siteName: 'Memorial Sloan Kettering',      date: '2024-04-08', status: 'Approved' },
    { id: 'ra3', milestoneName: 'HUB / patient support integration',  siteName: 'Johns Hopkins Cell Therapy',    date: '2024-04-07', status: 'Blocked' },
    { id: 'ra4', milestoneName: 'Clinical team training completed',   siteName: 'Seattle Cancer Care Alliance',  date: '2024-04-05', status: 'Blocked' },
    { id: 'ra5', milestoneName: 'Test shipment / dry run completed',  siteName: "Boston Children's Hospital",    date: '2024-04-04', status: 'Pending Approval' },
    { id: 'ra6', milestoneName: 'Workflow mapping completed',         siteName: 'Mayo Clinic CAR-T Center',      date: '2024-04-03', status: 'Approved' },
    { id: 'ra7', milestoneName: 'MSA negotiation completed',          siteName: 'Advanced BioProcessing Corp',   date: '2024-04-02', status: 'Approved' },
    { id: 'ra8', milestoneName: 'Site candidate created',             siteName: 'BioTech Manufacturing West',    date: '2024-04-01', status: 'Approved' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getBadgeClass(status) {
    const map = {
        'Not Started':      'badge badge-not-started',
        'In Progress':      'badge badge-in-progress',
        'Pending Approval': 'badge badge-pending',
        'Approved':         'badge badge-approved',
        'Blocked':          'badge badge-blocked',
        'Activated':        'badge badge-approved',
    };
    return map[status] || 'badge badge-not-started';
}

function getDotClass(status) {
    if (status === 'Approved' || status === 'Activated') return 'timeline-dot timeline-dot--green';
    if (status === 'Blocked')                            return 'timeline-dot timeline-dot--red';
    if (status === 'Pending Approval')                   return 'timeline-dot timeline-dot--blue';
    return 'timeline-dot timeline-dot--gray';
}

// ─── Component ────────────────────────────────────────────────────────────────

export default class CgtNetworkDashboard extends LightningElement {

    @track selectedSiteType = 'All';
    @track selectedPathway = 'All';
    @track _refreshCount = 0;

    get lastUpdated() {
        const now = new Date();
        return now.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    // ── Filter Options ───────────────────────────────────────────────────────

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

    // ── Filtered Sites ───────────────────────────────────────────────────────

    get _filteredSites() {
        return MOCK_SITES.filter(s => {
            if (this.selectedSiteType !== 'All' && s.siteType !== this.selectedSiteType) return false;
            if (this.selectedPathway !== 'All' && s.pathway !== 'Both' && s.pathway !== this.selectedPathway) return false;
            return true;
        });
    }

    get filteredSiteCount() {
        return `${this._filteredSites.length} sites`;
    }

    // ── KPI Cards ────────────────────────────────────────────────────────────

    get kpiCards() {
        const sites = this._filteredSites;
        const totalSites     = sites.length;
        const activatedSites = sites.filter(s => s.status === 'Activated').length;
        const blockedSites   = sites.filter(s => s.status === 'Blocked').length;

        const totalMs    = sites.reduce((acc, s) => acc + s.totalMilestones, 0);
        const approvedMs = sites.reduce((acc, s) => acc + s.activatedMilestones, 0);
        const pct        = totalMs > 0 ? Math.round((approvedMs / totalMs) * 100) : 0;

        // Average days from first milestone to activation: mock calc
        const avgDays = 142;

        return [
            {
                id: 'capacity',
                value: `${pct}%`,
                label: 'Network Capacity',
                trend: `${approvedMs} of ${totalMs} milestones approved`,
                trendIcon: 'utility:trending_up',
                icon: 'utility:network_coverage',
                cardClass: 'kpi-card kpi-card--purple',
            },
            {
                id: 'activated',
                value: `${activatedSites}/${totalSites}`,
                label: 'Sites Activated',
                trend: `${Math.round((activatedSites / (totalSites || 1)) * 100)}% activation rate`,
                trendIcon: 'utility:check',
                icon: 'utility:activated',
                cardClass: 'kpi-card kpi-card--green',
            },
            {
                id: 'avgtime',
                value: `${avgDays}d`,
                label: 'Avg Time-to-Activation',
                trend: '12d faster than benchmark',
                trendIcon: 'utility:trending_up',
                icon: 'utility:clock',
                cardClass: 'kpi-card kpi-card--blue',
            },
            {
                id: 'atrisk',
                value: blockedSites,
                label: 'Milestones At Risk',
                trend: blockedSites > 0 ? 'Requires immediate attention' : 'No blocked items',
                trendIcon: blockedSites > 0 ? 'utility:warning' : 'utility:check',
                icon: 'utility:error',
                cardClass: blockedSites > 0 ? 'kpi-card kpi-card--red' : 'kpi-card kpi-card--green',
            },
        ];
    }

    // ── Phase Completion ─────────────────────────────────────────────────────

    get phaseCompletionData() {
        return PHASE_DEFINITIONS.map(phase => {
            const pct = phase.totalAcrossNetwork > 0
                ? Math.round((phase.completedAcrossNetwork / phase.totalAcrossNetwork) * 100)
                : 0;
            return {
                id:              phase.id,
                name:            phase.name,
                icon:            phase.icon,
                completionPct:   pct,
                completionLabel: `${pct}%`,
                countLabel:      `${phase.completedAcrossNetwork}/${phase.totalAcrossNetwork}`,
            };
        });
    }

    // ── Sites Requiring Action ───────────────────────────────────────────────

    get sitesRequiringAction() {
        return this._filteredSites
            .filter(s => s.status === 'Blocked' || (s.activatedMilestones / s.totalMilestones) < 0.3)
            .map(s => ({
                id:              s.id,
                name:            s.name,
                siteType:        s.siteType,
                pathway:         s.pathway,
                status:          s.status,
                statusBadgeClass: getBadgeClass(s.status),
                daysBlockedLabel: s.daysBlocked > 0 ? `${s.daysBlocked}d blocked` : 'Early Stage',
            }));
    }

    get hasSitesRequiringAction() {
        return this.sitesRequiringAction.length > 0;
    }

    get actionSiteCount() {
        return this.sitesRequiringAction.length;
    }

    // ── Site Type Distribution ───────────────────────────────────────────────

    get siteTypeDistribution() {
        const sites = this._filteredSites;
        const types = [
            { id: 'supply',    label: 'Supply',    icon: 'standard:product',          cardClass: 'dist-card dist-card--purple' },
            { id: 'apheresis', label: 'Apheresis', icon: 'standard:service_resource', cardClass: 'dist-card dist-card--blue' },
            { id: 'infusion',  label: 'Infusion',  icon: 'standard:medication',       cardClass: 'dist-card dist-card--green' },
        ];

        return types.map(t => {
            const typeSites    = sites.filter(s => s.siteType === t.label);
            const count        = typeSites.length;
            const activated    = typeSites.filter(s => s.status === 'Activated').length;
            const activationPct = count > 0 ? Math.round((activated / count) * 100) : 0;

            return {
                ...t,
                count,
                activationPct,
                activationLabel: `${activationPct}%`,
            };
        });
    }

    // ── Recent Activity ──────────────────────────────────────────────────────

    get recentActivity() {
        return RECENT_ACTIVITY.map(act => ({
            ...act,
            statusBadgeClass: getBadgeClass(act.status),
            dotClass:         getDotClass(act.status),
        }));
    }

    // ── Event Handlers ───────────────────────────────────────────────────────

    handleSiteTypeChange(event) {
        this.selectedSiteType = event.detail.value;
    }

    handlePathwayChange(event) {
        this.selectedPathway = event.detail.value;
    }

    handleRefresh() {
        this._refreshCount += 1;
    }
}

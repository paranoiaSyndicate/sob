import { LightningElement, wire } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import ChartJs from '@salesforce/resourceUrl/ChartJs';
import getSites from '@salesforce/apex/OnboardingProgressController.getSites';

const STAGES = [
    { name: 'Primary Center Info', field: 'Primary_Center_Info_Completed__c', color: '#4CAF50', percentage: 5 }, // Green
    { name: 'Referral', field: 'Referral_Completed__c', color: '#8BC34A', percentage: 5 }, // Light Green
    { name: 'Apheresis & Qualification', field: 'Apheresis_Qualification_Completed__c', color: '#FF9800', percentage: 10 }, // Orange
    { name: 'Contacts Info', field: 'Contacts_Info_Completed__c', color: '#FFB300', percentage: 10 }, // Amber
    { name: 'Clinical Trial Info', field: 'Clinical_Trial_Info_Completed__c', color: '#9C27B0', percentage: 15 }, // Purple
    { name: 'Market Access/Payers', field: 'Market_Access_Payers_Completed__c', color: '#673AB7', percentage: 15 }, // Deep Purple
    { name: 'Contracts/Doc', field: 'Contracts_Doc_Completed__c', color: '#00BCD4', percentage: 10 }, // Cyan
    { name: 'IT Security', field: 'IT_Security_Completed__c', color: '#0097A7', percentage: 10 }, // Dark Cyan
    { name: 'Technical Qualification', field: 'Technical_Qualification_Completed__c', color: '#2196F3', percentage: 10 }, // Blue
    { name: 'Activate Site', field: 'Activate_Site_Completed__c', color: '#0D47A1', percentage: 10 } // Dark Blue
];

export default class SiteOnboardingChart extends LightningElement {
    chart;
    chartJsInitialized = false;
    sites = [];
    percentageLabels = [];

    renderedCallback() {
        if (this.chartJsInitialized) {
            return;
        }
        this.chartJsInitialized = true;

        Promise.all([loadScript(this, ChartJs)])
            .then(() => {
                console.log('Chart.js loaded successfully');
                this.initializeChart();
            })
            .catch(error => {
                console.error('Error loading Chart.js:', error);
            });

        // Add scroll event listener to adjust percentage labels
        const container = this.template.querySelector('.chart-container');
        if (container) {
            container.addEventListener('scroll', this.handleScroll.bind(this));
        }
    }

    @wire(getSites)
    wiredSites({ error, data }) {
        if (data) {
            this.sites = data;
            if (this.chartJsInitialized) {
                this.initializeChart();
            }
        } else if (error) {
            console.error('Error fetching sites:', error);
        }
    }

    get dynamicHeight() {
        const calculatedHeight = this.sites.length * 25; // 25px per site for compactness
        const maxHeight = 800; // Cap the height to fit within the container
        return Math.min(calculatedHeight, maxHeight); // Ensure the canvas doesn't exceed the container height
    }

    handleScroll(event) {
        // Update percentage label positions based on scroll
        const scrollTop = event.target.scrollTop;
        this.percentageLabels = this.percentageLabels.map(label => {
            const originalTop = parseFloat(label.style.match(/top: \d+\.?\d*px/)[1]);
            const adjustedTop = originalTop - scrollTop;
            return {
                ...label,
                style: label.style.replace(/top: \d+\.?\d*px/, `top: ${adjustedTop}px`)
            };
        });
    }

    initializeChart() {
        if (!this.sites || !window.Chart) return;

        const ctx = this.template.querySelector('.chart-canvas').getContext('2d');

        // Prepare labels (site names)
        const labels = this.sites.map(site => site.Name);

        // Calculate overall percentage for each site and prepare percentage labels
        this.percentageLabels = [];
        const barHeight = 25; // Matches the dynamicHeight calculation (25px per site)
        const canvasWidth = 800; // Matches canvas width

        this.sites.forEach((site, index) => {
            let totalProgress = 0;
            STAGES.forEach(stage => {
                if (site[stage.field]) {
                    totalProgress += stage.percentage;
                }
            });

            // Calculate the position of the percentage label
            const progressPercentage = (totalProgress / 100) * 100;
            const xPosition = (progressPercentage / 100) * (canvasWidth - 90) + 20; // Adjusted for padding
            const yPosition = (index * barHeight) + (barHeight / 2) + 10; // Center vertically on the bar

            this.percentageLabels.push({
                siteName: site.Name,
                percentage: totalProgress,
                style: `position: absolute; left: ${xPosition}px; top: ${yPosition}px; font-size: 10px; color: #333; font-family: Salesforce Sans, Arial, sans-serif;`
            });
        });

        // Destroy previous chart instance if it exists
        if (this.chart) {
            this.chart.destroy();
        }

        // Create the chart using horizontalBar type
        this.chart = new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: labels,
                datasets: STAGES.map(stage => ({
                    label: stage.name,
                    data: this.sites.map(site => (site[stage.field] ? stage.percentage : 0)),
                    backgroundColor: stage.color,
                    stack: 'Stack 0',
                    barThickness: 15 // Compact bar thickness
                }))
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                scales: {
                    xAxes: [{
                        stacked: true,
                        scaleLabel: {
                            display: true,
                            labelString: 'Completion Percentage',
                            fontSize: 12,
                            fontFamily: 'Salesforce Sans, Arial, sans-serif',
                            fontColor: '#555'
                        },
                        ticks: {
                            min: 0,
                            max: 100,
                            stepSize: 20,
                            fontSize: 10,
                            fontFamily: 'Salesforce Sans, Arial, sans-serif',
                            fontColor: '#555'
                        },
                        gridLines: {
                            display: false
                        }
                    }],
                    yAxes: [{
                        stacked: true,
                        scaleLabel: {
                            display: true,
                            labelString: 'Sites',
                            fontSize: 12,
                            fontFamily: 'Salesforce Sans, Arial, sans-serif',
                            fontColor: '#555'
                        },
                        gridLines: {
                            display: false
                        },
                        ticks: {
                            padding: 15,
                            fontSize: 10,
                            fontFamily: 'Salesforce Sans, Arial, sans-serif',
                            fontColor: '#555'
                        }
                    }]
                },
                title: {
                    display: true,
                    text: 'Top Priority Centers Onboarding Progress',
                    fontSize: 16,
                    fontFamily: 'Salesforce Sans, Arial, sans-serif',
                    fontColor: '#333',
                    padding: 10
                },
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        generateLabels: function(chart) {
                            const labels = Chart.defaults.global.legend.labels.generateLabels(chart);
                            labels.forEach(label => {
                                label.pointStyle = 'circle';
                            });
                            return labels;
                        },
                        fontSize: 10,
                        fontFamily: 'Salesforce Sans, Arial, sans-serif',
                        fontColor: '#555',
                        boxWidth: 8,
                        padding: 10
                    }
                },
                tooltips: {
                    backgroundColor: '#333',
                    titleFontSize: 12,
                    titleFontFamily: 'Salesforce Sans, Arial, sans-serif',
                    bodyFontSize: 10,
                    bodyFontFamily: 'Salesforce Sans, Arial, sans-serif',
                    cornerRadius: 4,
                    callbacks: {
                        label: (tooltipItem, data) => {
                            const dataset = data.datasets[tooltipItem.datasetIndex];
                            const stageName = dataset.label;
                            const stageValue = tooltipItem.xLabel;
                            return `${stageName}: ${stageValue}%`;
                        },
                        title: (tooltipItems, data) => {
                            return tooltipItems[0].yLabel;
                        }
                    }
                },
                layout: {
                    padding: {
                        left: 10,
                        right: 90,
                        top: 0,
                        bottom: 0
                    }
                }
            }
        });
    }
}
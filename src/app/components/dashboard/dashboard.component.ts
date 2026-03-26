import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { RiskSummary } from '../../core/models/dashboard.model';
import { Chart, ChartConfiguration, ChartData, ChartType, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  loading = false;
  riskSummary: RiskSummary | null = null;
  error = '';
  
  // Chart objects
  categoryChart: any = null;
  statusChart: any = null;
  trendChart: any = null;
  chartsInitialized = false;
  
  // Power BI theme colors
  powerBIColors = [
    '#01B8AA', // Teal
    '#374649', // Dark Gray
    '#FD625E', // Red
    '#F2C80F', // Yellow
    '#5F6B6D', // Medium Gray
    '#8AD4EB', // Light Blue
    '#FE9666', // Orange
    '#A66999', // Purple
    '#3599B8', // Blue
    '#DFBFBF'  // Light Brown
  ];
  
  // Category colors using Power BI theme
  categoryColors: { [key: string]: string } = {
    'STRATEGIC': this.powerBIColors[0],
    'OPERATIONAL': this.powerBIColors[2],
    'FINANCIAL': this.powerBIColors[3],
    'COMPLIANCE': this.powerBIColors[6],
    'TECHNOLOGICAL': this.powerBIColors[7],
    'UNKNOWN': this.powerBIColors[4]
  };
  
  // Status colors using Power BI theme
  statusColors: { [key: string]: string } = {
    'OPEN': this.powerBIColors[2],         // Red
    'IN_TREATMENT': this.powerBIColors[3], // Yellow
    'MITIGATED': this.powerBIColors[0],    // Teal
    'ACCEPTED': this.powerBIColors[8],     // Blue
    'CLOSED': this.powerBIColors[4]        // Gray
  };

  constructor(
    private dashboardService: DashboardService,
    public authService: AuthService,
    private router: Router,
    private translate: TranslateService
  ) {
    console.log('Dashboard component initialized');
  }

  ngOnInit(): void {
    console.log('Dashboard component ngOnInit');
    this.loadData();
  }
  
  ngAfterViewInit(): void {
    console.log('Dashboard component ngAfterViewInit');
    // If data was loaded before view was initialized, create charts now
    if (this.riskSummary && !this.chartsInitialized) {
      setTimeout(() => this.initCharts(), 500);
    }
  }
  
  ngOnDestroy(): void {
    // Clean up charts when component is destroyed
    this.destroyCharts();
  }
  
  destroyCharts(): void {
    if (this.categoryChart) {
      this.categoryChart.destroy();
      this.categoryChart = null;
    }
    
    if (this.statusChart) {
      this.statusChart.destroy();
      this.statusChart = null;
    }
    
    if (this.trendChart) {
      this.trendChart.destroy();
      this.trendChart = null;
    }
    
    this.chartsInitialized = false;
  }

  loadData(): void {
    console.log('Loading dashboard data');
    this.loading = true;
    this.error = '';

    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        this.riskSummary = summary;
        this.loading = false;
        setTimeout(() => {
          if (document.getElementById('categoryChart')) {
            this.initCharts();
          }
        }, 500);
      },
      error: (err) => {
        console.error('Error loading dashboard data', err);
        this.error = 'Failed to load dashboard data';
        this.loading = false;
      }
    });
  }

  // Initialize charts
  initCharts(): void {
    console.log('Initializing charts');
    if (!this.riskSummary) {
      console.error('Cannot initialize charts: No risk summary data available');
      return;
    }
    
    // First destroy any existing charts
    this.destroyCharts();
    
    try {
      // Set up chart configurations
      this.setupCategoryChart();
      this.setupStatusChart();
      this.setupTrendChart();
      
      this.chartsInitialized = true;
      console.log('Charts initialized successfully');
    } catch (error) {
      console.error('Error initializing charts:', error);
      this.error = 'Failed to initialize charts';
    }
  }
  
  setupCategoryChart(): void {
    console.log('Setting up category chart');
    const categoryCtx = document.getElementById('categoryChart') as HTMLCanvasElement;
    if (!categoryCtx) {
      console.error('Category chart element not found');
      return;
    }
    
    // Get category colors and prepare chart data from byRawRiskLevel
    const riskLevelEntries = Object.entries(this.riskSummary?.byRawRiskLevel || {});
    const labels = riskLevelEntries.map(([label]) => label);
    const data = riskLevelEntries.map(([, count]) => count);
    const colors = labels.map((label: string) => this.getCategoryColor(label));
    
    // Create pie chart with Power BI styling
    this.categoryChart = new Chart(categoryCtx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 1,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: 10
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',  // Dark background
            titleColor: '#ffffff',  // White text
            bodyColor: '#ffffff',   // White text
            titleFont: {
              size: 13,
              weight: 'bold'
            },
            bodyFont: {
              size: 12
            },
            padding: 10,
            borderColor: 'rgba(0, 150, 136, 0.5)',  // Cyber green border
            borderWidth: 1,
            boxPadding: 5,
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.raw as number;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
                const percentage = Math.round((value / total) * 100);
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }
  
  setupStatusChart(): void {
    console.log('Setting up status chart');
    const statusCtx = document.getElementById('statusChart') as HTMLCanvasElement;
    if (!statusCtx) {
      console.error('Status chart element not found');
      return;
    }
    
    // Prepare status chart data from byScenarioStatus
    const statusEntries = Object.entries(this.riskSummary?.byScenarioStatus || {});
    const labels = statusEntries.map(([label]) => label);
    const data = statusEntries.map(([, count]) => count);
    const colors = labels.map((status: string) => this.getStatusColor(status));
    
    // Create doughnut chart with Power BI styling
    this.statusChart = new Chart(statusCtx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 1,
          hoverOffset: 8,
          borderRadius: 2,
          spacing: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        layout: {
          padding: 10
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',  // Dark background
            titleColor: '#ffffff',  // White text
            bodyColor: '#ffffff',   // White text
            titleFont: {
              size: 13,
              weight: 'bold'
            },
            bodyFont: {
              size: 12
            },
            padding: 10,
            borderColor: 'rgba(0, 150, 136, 0.5)',  // Cyber green border
            borderWidth: 1,
            boxPadding: 5,
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.raw as number;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
                const percentage = Math.round((value / total) * 100);
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }
  
  setupTrendChart(): void {
    console.log('Setting up trend chart');
    const trendCtx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!trendCtx) {
      console.error('Trend chart element not found');
      return;
    }
    
    // Prepare treatment strategy chart data from byTreatmentStrategy
    const treatmentEntries = Object.entries(this.riskSummary?.byTreatmentStrategy || {});
    const labels = treatmentEntries.map(([label]) => label);
    const data = treatmentEntries.map(([, count]) => count);
    
    // Create line chart with Power BI styling
    this.trendChart = new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Total des risques',
          data: data,
          fill: true,
          backgroundColor: 'rgba(1, 184, 170, 0.1)', // Using Power BI teal color
          borderColor: this.powerBIColors[0],        // Teal
          tension: 0.3,
          pointBackgroundColor: '#fff',
          pointBorderColor: this.powerBIColors[0],
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 10,
            right: 20,
            bottom: 10,
            left: 10
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',  // Dark background
            titleColor: '#ffffff',  // White text
            bodyColor: '#ffffff',   // White text
            titleFont: {
              size: 13,
              weight: 'bold'
            },
            bodyFont: {
              size: 12
            },
            padding: 10,
            borderColor: 'rgba(0, 150, 136, 0.5)',  // Cyber green border
            borderWidth: 1,
            boxPadding: 5
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#ffffff',  // White text for dark theme
              font: {
                size: 11
              },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 150, 136, 0.1)'  // Cyber green grid lines
            },
            ticks: {
              color: '#ffffff',  // White text for dark theme
              font: {
                size: 11
              },
              precision: 0
            }
          }
        }
      }
    });
  }
  
  // Method to get category color
  getCategoryColor(category: string): string {
    return this.categoryColors[category] || this.powerBIColors[4]; // Default to gray
  }
  
  // Method to get status color
  getStatusColor(status: string): string {
    return this.statusColors[status] || this.powerBIColors[4]; // Default to gray
  }
  
  // Method to get risk level color
  getRiskLevelColor(level: number): string {
    switch(level) {
      case 1: return this.powerBIColors[0]; // Teal
      case 2: return this.powerBIColors[6]; // Orange
      case 3: return this.powerBIColors[3]; // Yellow
      case 4: return this.powerBIColors[2]; // Red
      case 5: return '#d32f2f';            // Dark Red
      default: return this.powerBIColors[0]; // Default Teal
    }
  }
  
  // Format date
  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

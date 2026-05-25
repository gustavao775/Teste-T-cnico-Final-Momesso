import { Component, ElementRef, ViewChild, input, effect, AfterViewInit, OnDestroy } from '@angular/core';
import { Chart, registerables } from 'chart.js/auto';
import { CompanyDistribution } from '../../models/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-charts',
  standalone: true,
  template: `
    <div class="charts-container">
      <div class="chart-box">
        <h3>Máquinas por Empresa</h3>
        <div class="canvas-wrapper">
          <canvas #barCanvas></canvas>
        </div>
      </div>

      <div class="chart-box">
        <h3>Distribuição de Usuários por Empresa</h3>
        <div class="canvas-wrapper">
          <canvas #pieCanvas></canvas>
        </div>
      </div>

      <div class="chart-box">
        <h3>Máquinas Ativas vs Inativas</h3>
        <div class="canvas-wrapper">
          <canvas #doughnutCanvas></canvas>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .charts-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 24px;
      margin-top: 24px;
    }

    .chart-box {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 24px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      height: 380px;
    }

    .chart-box h3 {
      margin: 0 0 16px;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text);
    }

    .canvas-wrapper {
      position: relative;
      flex-grow: 1;
      height: 100%;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    canvas {
      width: 100% !important;
      height: 100% !important;
    }
  `],
})
export class ChartsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('barCanvas') barCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('doughnutCanvas') doughnutCanvas!: ElementRef<HTMLCanvasElement>;

  machinesByCompany = input.required<CompanyDistribution[]>();
  usersByCompany = input.required<CompanyDistribution[]>();
  activeVsInactive = input.required<{ active: number; inactive: number }>();

  private barChart: Chart | null = null;
  private pieChart: Chart | null = null;
  private doughnutChart: Chart | null = null;
  private isLoaded = false;

  constructor() {
    // Automatically trigger updates when input signals change
    effect(() => {
      const machines = this.machinesByCompany();
      const users = this.usersByCompany();
      const status = this.activeVsInactive();

      if (this.isLoaded) {
        this.updateCharts(machines, users, status);
      }
    });
  }

  ngAfterViewInit() {
    this.isLoaded = true;
    this.updateCharts(
      this.machinesByCompany(),
      this.usersByCompany(),
      this.activeVsInactive()
    );
  }

  ngOnDestroy() {
    this.destroyCharts();
  }

  private destroyCharts() {
    if (this.barChart) this.barChart.destroy();
    if (this.pieChart) this.pieChart.destroy();
    if (this.doughnutChart) this.doughnutChart.destroy();
  }

  private updateCharts(
    machines: CompanyDistribution[],
    users: CompanyDistribution[],
    status: { active: number; inactive: number }
  ) {
    this.destroyCharts();

    // 1. Bar Chart: Machines by Company
    const barCtx = this.barCanvas?.nativeElement.getContext('2d');
    if (barCtx) {
      this.barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: machines.map((m) => m.companyName),
          datasets: [
            {
              label: 'Máquinas',
              data: machines.map((m) => m.count),
              backgroundColor: '#E85813',
              borderColor: '#c64307',
              borderWidth: 1,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
          },
        },
      });
    }

    // 2. Pie Chart: Users by Company
    const pieCtx = this.pieCanvas?.nativeElement.getContext('2d');
    if (pieCtx) {
      const colors = ['#2c4f84', '#E85813', '#137333', '#673ab7', '#009688', '#ff9800', '#795548'];
      this.pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
          labels: users.map((u) => u.companyName),
          datasets: [
            {
              data: users.map((u) => u.count),
              backgroundColor: users.map((_, i) => colors[i % colors.length]),
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, padding: 12 },
            },
          },
        },
      });
    }

    // 3. Doughnut Chart: Active vs Inactive Machines
    const doughnutCtx = this.doughnutCanvas?.nativeElement.getContext('2d');
    if (doughnutCtx) {
      this.doughnutChart = new Chart(doughnutCtx, {
        type: 'doughnut',
        data: {
          labels: ['Ativas', 'Inativas'],
          datasets: [
            {
              data: [status.active, status.inactive],
              backgroundColor: ['#137333', '#d93025'],
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, padding: 12 },
            },
          },
          cutout: '65%',
        },
      });
    }
  }
}

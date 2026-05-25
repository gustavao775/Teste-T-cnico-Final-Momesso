import { Component, input, computed } from '@angular/core';
import { DashboardAlerts } from '../../models/dashboard.model';

@Component({
  selector: 'app-alerts',
  standalone: true,
  template: `
    <div class="alerts-panel">
      <div class="panel-header">
        <div class="title-row">
          <i class="material-icons warn-icon">notifications_active</i>
          <h3>Alertas e Pendências</h3>
        </div>
        <span class="count-badge" [class.danger]="totalAlerts() > 0">{{ totalAlerts() }} alerta(s)</span>
      </div>

      <div class="alerts-list">
        @if (totalAlerts() === 0) {
          <div class="empty-alerts">
            <i class="material-icons success-icon">check_circle</i>
            <p>Nenhuma pendência encontrada. Tudo em ordem!</p>
          </div>
        }

        <!-- 1. Machines without responsible -->
        @for (m of alerts().machinesWithoutResponsible; track m.id) {
          <div class="alert-item error">
            <i class="material-icons">person_off</i>
            <div class="alert-content">
              <strong>Máquina sem responsável</strong>
              <p>O equipamento <em>{{ m.name }}</em> não possui um usuário responsável associado.</p>
            </div>
          </div>
        }

        <!-- 2. Companies without users -->
        @for (c of alerts().companiesWithoutUsers; track c.id) {
          <div class="alert-item warn">
            <i class="material-icons">group_off</i>
            <div class="alert-content">
              <strong>Empresa sem usuários</strong>
              <p>A empresa <em>{{ c.name }}</em> está cadastrada mas não possui nenhum usuário vinculado.</p>
            </div>
          </div>
        }

        <!-- 3. Machines without patrimonio -->
        @for (m of alerts().machinesWithoutPatrimonio; track m.id) {
          <div class="alert-item info">
            <i class="material-icons">qr_code</i>
            <div class="alert-content">
              <strong>Máquina sem patrimônio</strong>
              <p>O equipamento <em>{{ m.name }}</em> está sem número de patrimônio preenchido.</p>
            </div>
          </div>
        }

        <!-- 4. Incomplete Registrations -->
        @for (reg of alerts().incompleteRegistrations; track reg.id + reg.detail) {
          <div class="alert-item detail">
            <i class="material-icons">assignment_late</i>
            <div class="alert-content">
              <strong>Registro Incompleto ({{ formatType(reg.type) }})</strong>
              <p>O registro <em>{{ reg.name || 'Sem nome' }}</em> está incompleto: {{ reg.detail }}.</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .alerts-panel {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 24px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      height: 100%;
      max-height: 800px;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--line);
      padding-bottom: 14px;
    }

    .title-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .title-row i {
      color: #ff9800;
    }

    .panel-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text);
    }

    .count-badge {
      font-size: 0.78rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      background: rgba(19, 115, 51, 0.08);
      color: var(--success);
    }

    .count-badge.danger {
      background: rgba(217, 48, 37, 0.08);
      color: var(--danger);
    }

    .alerts-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow-y: auto;
      flex-grow: 1;
      padding-right: 4px;
    }

    /* Custom scrollbar for alerts list */
    .alerts-list::-webkit-scrollbar {
      width: 4px;
    }
    .alerts-list::-webkit-scrollbar-thumb {
      background: var(--line);
      border-radius: 4px;
    }

    .alert-item {
      display: flex;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      border-left: 4px solid #9e9e9e;
      background: var(--panel-strong);
      align-items: flex-start;
      font-size: 0.85rem;
      animation: alertSlide 0.3s ease-out;
    }

    .alert-item i {
      font-size: 20px;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .alert-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .alert-content strong {
      color: var(--text);
    }

    .alert-content p {
      margin: 0;
      color: var(--muted);
      line-height: 1.3;
    }

    /* Color variations for alerts */
    .alert-item.error {
      border-left-color: var(--danger);
      background: rgba(217, 48, 37, 0.02);
    }
    .alert-item.error i {
      color: var(--danger);
    }

    .alert-item.warn {
      border-left-color: #ff9800;
      background: rgba(255, 152, 0, 0.02);
    }
    .alert-item.warn i {
      color: #ff9800;
    }

    .alert-item.info {
      border-left-color: #009688;
      background: rgba(0, 150, 136, 0.02);
    }
    .alert-item.info i {
      color: #009688;
    }

    .alert-item.detail {
      border-left-color: #673ab7;
      background: rgba(103, 58, 183, 0.02);
    }
    .alert-item.detail i {
      color: #673ab7;
    }

    .empty-alerts {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 40px 20px;
      color: var(--muted);
    }

    .empty-alerts i {
      font-size: 48px;
      margin-bottom: 12px;
    }

    .success-icon {
      color: var(--success);
    }

    @keyframes alertSlide {
      from { transform: translateX(10px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `],
})
export class AlertsComponent {
  alerts = input.required<DashboardAlerts>();

  totalAlerts = computed(() => {
    const data = this.alerts();
    return (
      data.machinesWithoutResponsible.length +
      data.companiesWithoutUsers.length +
      data.machinesWithoutPatrimonio.length +
      data.incompleteRegistrations.length
    );
  });

  formatType(type: string): string {
    switch (type) {
      case 'EMPRESA':
        return 'Empresa';
      case 'USUARIO':
        return 'Usuário';
      case 'MAQUINA':
        return 'Máquina';
      default:
        return type;
    }
  }
}

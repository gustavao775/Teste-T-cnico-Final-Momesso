import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RecentActivity } from '../../models/dashboard.model';

@Component({
  selector: 'app-recent-activities',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="recent-card">
      <div class="card-header">
        <h3>Atividades Recentes</h3>
        <span class="subtitle">Últimos registros adicionados no sistema</span>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Tipo</th>
              <th>Data de Cadastro</th>
            </tr>
          </thead>
          <tbody>
            @if (!activities().length) {
              <tr>
                <td colspan="3" class="empty-state">Nenhuma atividade recente registrada.</td>
              </tr>
            } @else {
              @for (act of activities(); track act.name + act.createdAt) {
                <tr>
                  <td class="bold-text">{{ act.name }}</td>
                  <td>
                    <span class="type-badge" [class]="act.type.toLowerCase()">
                      {{ formatType(act.type) }}
                    </span>
                  </td>
                  <td class="muted-text">{{ act.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .recent-card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 24px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
    }

    .card-header {
      margin-bottom: 18px;
    }

    .card-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text);
    }

    .subtitle {
      font-size: 0.82rem;
      color: var(--muted);
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--line);
    }

    th, td {
      padding: 12px 16px;
      text-align: left;
      font-size: 0.9rem;
    }

    th {
      background: var(--panel-strong);
      color: var(--text);
      font-weight: 700;
      border-bottom: 1px solid var(--line);
      text-transform: uppercase;
      font-size: 0.78rem;
      letter-spacing: 0.04em;
    }

    td {
      border-bottom: 1px solid var(--line);
    }

    tr:last-child td {
      border-bottom: none;
    }

    .bold-text {
      font-weight: 600;
      color: var(--text);
    }

    .muted-text {
      color: var(--muted);
      font-size: 0.85rem;
    }

    .type-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
    }

    .type-badge.empresa {
      background: rgba(44, 79, 132, 0.08);
      color: #2c4f84;
    }

    .type-badge.usuario {
      background: rgba(104, 58, 183, 0.08);
      color: #673ab7;
    }

    .type-badge.maquina {
      background: var(--accent-light);
      color: var(--accent-dark);
    }

    .empty-state {
      text-align: center;
      padding: 24px;
      color: var(--muted);
    }
  `],
})
export class RecentActivitiesComponent {
  activities = input.required<RecentActivity[]>();

  formatType(type: 'EMPRESA' | 'USUARIO' | 'MAQUINA'): string {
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

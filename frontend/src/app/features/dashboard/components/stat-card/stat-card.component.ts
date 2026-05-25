import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="stat-card" [class]="colorClass()">
      <div class="icon-wrapper">
        <i class="material-icons">{{ icon() }}</i>
      </div>
      <div class="stat-details">
        <span class="value">{{ value() }}</span>
        <h4 class="title">{{ title() }}</h4>
        <p class="description">{{ description() }}</p>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px;
      border: 1px solid var(--line);
      border-radius: 20px;
      background: var(--panel);
      box-shadow: var(--shadow);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.06);
    }

    .icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: var(--accent-light);
      color: var(--accent);
    }

    .icon-wrapper i {
      font-size: 28px;
    }

    .stat-details {
      display: flex;
      flex-direction: column;
    }

    .value {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text);
      line-height: 1.2;
    }

    .title {
      margin: 4px 0 2px;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text);
    }

    .description {
      margin: 0;
      font-size: 0.82rem;
      color: var(--muted);
      line-height: 1.3;
    }

    /* Colors and styles for different cards */
    .stat-card.blue .icon-wrapper {
      background: rgba(44, 79, 132, 0.08);
      color: #2c4f84;
    }
    .stat-card.green .icon-wrapper {
      background: rgba(19, 115, 51, 0.08);
      color: var(--success);
    }
    .stat-card.orange .icon-wrapper {
      background: var(--accent-light);
      color: var(--accent);
    }
    .stat-card.red .icon-wrapper {
      background: rgba(217, 48, 37, 0.08);
      color: var(--danger);
    }
    .stat-card.purple .icon-wrapper {
      background: rgba(104, 58, 183, 0.08);
      color: #673ab7;
    }
    .stat-card.teal .icon-wrapper {
      background: rgba(0, 150, 136, 0.08);
      color: #009688;
    }
  `],
})
export class StatCardComponent {
  icon = input.required<string>();
  value = input.required<number | string>();
  title = input.required<string>();
  description = input.required<string>();
  colorClass = input<string>('orange');
}

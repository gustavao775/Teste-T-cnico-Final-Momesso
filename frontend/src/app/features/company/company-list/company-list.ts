import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { Company, CompanyPayload } from '../../../core/models/company.model';
import { CompanyService } from '../../../core/services/company.service';

@Component({
  selector: 'app-company-list',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './company-list.html',
  styleUrl: './company-list.css',
})
export class CompanyListComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly authService = inject(AuthService);

  protected readonly companies = signal<Company[]>([]);
  protected readonly editingId = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isModalOpen = signal(false);
  protected readonly searchTerm = signal('');

  private readonly searchInput$ = new Subject<string>();

  protected readonly filteredCompanies = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const list = this.companies();
    if (!term) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.cnpj.toLowerCase().includes(term),
    );
  });

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    cnpj: ['', [Validators.required, Validators.maxLength(18)]],
  });

  ngOnInit() {
    this.searchInput$
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchTerm.set(value));

    this.loadCompanies();
  }

  onSearchInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchInput$.next(value);
  }

  submit() {
    if (!this.authService.isAdmin() || this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    const payload = this.form.getRawValue() as CompanyPayload;
    const request = this.editingId()
      ? this.companyService.update(this.editingId()!, payload)
      : this.companyService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.isModalOpen.set(false);
        this.cancelEdit();
        this.loadCompanies();
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível salvar a empresa.');
      },
    });
  }

  openModal() {
    if (!this.authService.isAdmin()) return;
    this.cancelEdit();
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.cancelEdit();
  }

  startEdit(company: Company) {
    if (!this.authService.isAdmin()) {
      return;
    }

    this.editingId.set(company.id);
    this.form.patchValue({
      name: company.name,
      cnpj: company.cnpj,
    });
    this.isModalOpen.set(true);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset();
  }

  remove(company: Company) {
    if (!this.authService.isAdmin()) {
      return;
    }

    this.companyService.remove(company.id).subscribe({
      next: () => this.loadCompanies(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(error.error?.message ?? 'Não foi possível remover a empresa.');
      },
    });
  }

  private loadCompanies() {
    this.loading.set(true);
    this.errorMessage.set('');

    this.companyService.getAll().subscribe({
      next: (companies) => {
        this.companies.set(companies);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível carregar as empresas.');
      },
    });
  }
}

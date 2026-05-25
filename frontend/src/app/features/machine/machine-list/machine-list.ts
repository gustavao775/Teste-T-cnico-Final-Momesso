import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { Company } from '../../../core/models/company.model';
import { Machine, MachinePayload } from '../../../core/models/machine.model';
import { User } from '../../../core/models/user.model';
import { CompanyService } from '../../../core/services/company.service';
import { MachineService } from '../../../core/services/machine.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-machine-list',
  imports: [ReactiveFormsModule],
  templateUrl: './machine-list.html',
  styleUrl: './machine-list.css',
})
export class MachineListComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly machineService = inject(MachineService);
  private readonly companyService = inject(CompanyService);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly authService = inject(AuthService);

  protected readonly machines = signal<Machine[]>([]);
  protected readonly companies = signal<Company[]>([]);
  protected readonly users = signal<User[]>([]);
  protected readonly editingId = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isModalOpen = signal(false);
  protected readonly searchTerm = signal('');

  private readonly searchInput$ = new Subject<string>();

  protected readonly filteredMachines = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const list = this.machines();
    if (!term) return list;
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(term) ||
        m.serialNumber.toLowerCase().includes(term) ||
        (m.patrimonio && m.patrimonio.toLowerCase().includes(term)) ||
        (m.model && m.model.toLowerCase().includes(term)),
    );
  });

  protected readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    serialNumber: ['', [Validators.required, Validators.maxLength(100)]],
    companyId: ['', [Validators.required]],
    patrimonio: ['', [Validators.maxLength(100)]],
    model: ['', [Validators.maxLength(100)]],
    status: ['ACTIVE', [Validators.required]],
    responsibleId: [''],
  });

  // Watch company selection to filter available users
  protected readonly filteredUsersForSelectedCompany = computed(() => {
    const selectedCompanyId = this.form.value.companyId || (this.authService.isAdmin() ? '' : this.authService.currentUser()?.companyId);
    if (!selectedCompanyId) return [];
    return this.users().filter(u => u.companyId === selectedCompanyId);
  });

  ngOnInit() {
    this.searchInput$
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchTerm.set(value));

    const currentUser = this.authService.currentUser();

    if (currentUser && !this.authService.isAdmin()) {
      this.form.patchValue({ companyId: currentUser.companyId });
    }

    this.loadCompanies();
    this.loadUsers();
    this.loadMachines();
  }

  onSearchInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchInput$.next(value);
  }

  submit() {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    const rawValue = this.form.getRawValue();
    const payload: MachinePayload = {
      name: rawValue.name || '',
      serialNumber: rawValue.serialNumber || '',
      companyId: this.authService.isAdmin() ? rawValue.companyId || '' : this.authService.currentUser()?.companyId ?? '',
      patrimonio: rawValue.patrimonio || undefined,
      model: rawValue.model || undefined,
      status: rawValue.status || 'ACTIVE',
      responsibleId: rawValue.responsibleId || null,
    };
    const request = this.editingId()
      ? this.machineService.update(this.editingId()!, payload)
      : this.machineService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.isModalOpen.set(false);
        this.cancelEdit();
        this.loadMachines();
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível salvar a máquina.');
      },
    });
  }

  openModal() {
    this.cancelEdit();
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.cancelEdit();
  }

  startEdit(machine: Machine) {
    this.editingId.set(machine.id);
    this.form.patchValue({
      name: machine.name,
      serialNumber: machine.serialNumber,
      companyId: machine.companyId,
      patrimonio: machine.patrimonio || '',
      model: machine.model || '',
      status: machine.status || 'ACTIVE',
      responsibleId: machine.responsibleId || '',
    });
    this.isModalOpen.set(true);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      serialNumber: '',
      companyId: this.authService.isAdmin() ? '' : this.authService.currentUser()?.companyId ?? '',
      patrimonio: '',
      model: '',
      status: 'ACTIVE',
      responsibleId: '',
    });
  }

  remove(machine: Machine) {
    this.machineService.remove(machine.id).subscribe({
      next: () => this.loadMachines(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(error.error?.message ?? 'Não foi possível remover a máquina.');
      },
    });
  }

  companyName(companyId: string) {
    return this.companies().find((company) => company.id === companyId)?.name ?? companyId;
  }

  private loadMachines() {
    this.loading.set(true);
    this.machineService.getAll().subscribe({
      next: (machines) => {
        this.machines.set(machines);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível carregar as máquinas.');
      },
    });
  }

  private loadCompanies() {
    this.companyService.getAll().subscribe({
      next: (companies) => {
        this.companies.set(companies);

        if (!this.authService.isAdmin() && companies[0]) {
          this.form.patchValue({ companyId: companies[0].id });
        }
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(error.error?.message ?? 'Não foi possível carregar as empresas.');
      },
    });
  }

  private loadUsers() {
    this.userService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Erro ao carregar usuários:', error);
      },
    });
  }
}

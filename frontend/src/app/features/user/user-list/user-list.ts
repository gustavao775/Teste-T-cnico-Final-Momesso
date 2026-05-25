import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { Company } from '../../../core/models/company.model';
import { UpdateUserPayload, User } from '../../../core/models/user.model';
import { CompanyService } from '../../../core/services/company.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserListComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly authService = inject(AuthService);

  protected readonly users = signal<User[]>([]);
  protected readonly companies = signal<Company[]>([]);
  protected readonly editingId = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isModalOpen = signal(false);
  protected readonly searchTerm = signal('');

  private readonly searchInput$ = new Subject<string>();

  protected readonly filteredUsers = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const list = this.users();
    if (!term) return list;
    return list.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term),
    );
  });

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(128)]],
    role: ['USER' as 'ADMIN' | 'USER', [Validators.required]],
    companyId: ['', [Validators.required]],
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
    const payload: UpdateUserPayload = {
      name: rawValue.name,
      email: rawValue.email,
      role: rawValue.role,
      companyId: this.authService.isAdmin() ? rawValue.companyId : this.authService.currentUser()?.companyId,
    };

    if (!this.editingId() || rawValue.password) {
      payload.password = rawValue.password;
    }

    const request = this.editingId()
      ? this.userService.update(this.editingId()!, payload)
      : this.userService.create({
        name: payload.name!,
        email: payload.email!,
        password: payload.password!,
        role: payload.role!,
        companyId: payload.companyId!,
      });

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.isModalOpen.set(false);
        this.cancelEdit();
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível salvar o usuário.');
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

  startEdit(user: User) {
    this.editingId.set(user.id);
    this.form.patchValue({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      companyId: user.companyId,
    });
    this.updatePasswordRequired(false);
    this.isModalOpen.set(true);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      email: '',
      password: '',
      role: 'USER',
      companyId: this.authService.isAdmin() ? '' : this.authService.currentUser()?.companyId ?? '',
    });
    this.updatePasswordRequired(true);
  }

  remove(user: User) {
    this.userService.remove(user.id).subscribe({
      next: () => this.loadUsers(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(error.error?.message ?? 'Não foi possível remover o usuário.');
      },
    });
  }

  companyName(companyId: string) {
    return this.companies().find((company) => company.id === companyId)?.name ?? companyId;
  }

  private loadUsers() {
    this.loading.set(true);
    this.userService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(error.error?.message ?? 'Não foi possível carregar os usuários.');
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

  private updatePasswordRequired(required: boolean) {
    const validators = required
      ? [Validators.required, Validators.minLength(6), Validators.maxLength(128)]
      : [Validators.minLength(6), Validators.maxLength(128)];
    this.form.controls.password.setValidators(validators);
    this.form.controls.password.updateValueAndValidity();
  }
}

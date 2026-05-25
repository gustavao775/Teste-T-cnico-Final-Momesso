import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected loading = false;
  protected errorMessage = '';
  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      console.debug('[login] existing session found, redirecting to /companies');
      void this.router.navigateByUrl('/companies');
    }
  }

  async submit() {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    console.debug('[login] submit', { email: this.form.getRawValue().email });

    try {
      await firstValueFrom(this.authService.login(this.form.getRawValue()));
      console.debug('[login] navigating to /companies');
      await this.router.navigateByUrl('/companies');
    } catch (error) {
      const httpError = error as HttpErrorResponse;
      this.errorMessage = httpError.error?.message ?? 'Não foi possível realizar o login.';
      console.debug('[login] failed', { error: this.errorMessage });
    } finally {
      this.loading = false;
    }
  }
}

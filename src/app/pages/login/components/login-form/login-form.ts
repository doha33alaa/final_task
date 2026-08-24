import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../../services/auth';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css'
})
export class LoginForm {

  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private auth: Auth,
    private router: Router
  ) {

    this.loginForm = this.fb.group({
      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6)
        ]
      ]
    });
  }

  onSubmit(): void {

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const {
      email,
      password
    } = this.loginForm.value;

    this.auth
      .login(email, password)
      .subscribe({

        next: (user) => {

          this.isLoading = false;

          if (user.role === 'admin') {

            this.router.navigate([
              '/admin'
            ]);

            return;
          }

          if (user.role === 'collector') {

            this.router.navigate([
              '/collector'
            ]);

            return;
          }

          this.router.navigate([
            '/dashboard'
          ]);
        },

        error: (error) => {

          this.isLoading = false;

          console.error(
            'Login error:',
            error
          );

          if (error.status === 400) {

            this.errorMessage =
              'Invalid email or password.';

          } else {

            this.errorMessage =
              'Something went wrong. Please try again.';
          }
        }
      });
  }
}
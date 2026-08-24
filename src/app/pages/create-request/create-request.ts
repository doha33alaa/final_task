import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-request.html',
  styleUrl: './create-request.css'
})
export class CreateRequest {

  requestForm: FormGroup;
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  private apiUrl = 'http://localhost:3000';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.requestForm = this.fb.group({
      wasteType: ['', Validators.required],

      quantity: [
        '',
        [
          Validators.required,
          Validators.min(1),
          Validators.pattern(/^[0-9]+(\.[0-9]+)?$/)
        ]
      ],

      pickupAddress: [
        '',
        [
          Validators.required,
          Validators.minLength(3)
        ]
      ],

      preferredDate: [
        '',
        Validators.required
      ],

      notes: [
        '',
        Validators.maxLength(300)
      ]
    });
  }

  onSubmit(): void {

    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    const userId = localStorage.getItem('userId');

    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const formValue = this.requestForm.value;

    const requestData = {
      userId: Number(userId),
      wasteType: formValue.wasteType,
      quantity: Number(formValue.quantity),
      actualQuantity: 0,
      pickupAddress: formValue.pickupAddress,
      preferredDate: formValue.preferredDate,
      notes: formValue.notes || '',
      status: 'pending',
      points: 0
    };

    this.http
      .post(
        `${this.apiUrl}/requests`,
        requestData
      )
      .subscribe({
        next: () => {

          this.isLoading = false;

          this.successMessage =
            'Your request has been created successfully.';

          this.requestForm.reset();

          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1200);
        },

        error: (error) => {

          this.isLoading = false;

          console.error(error);

          this.errorMessage =
            'Something went wrong. Please try again.';
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
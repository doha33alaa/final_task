import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

interface RequestItem {
  id: number;
  userId: number;
  wasteType: string;
  quantity: number;
  actualQuantity: number;
  pickupAddress: string;
  preferredDate: string;
  notes: string;
  status: string;
  points: number;
}

@Component({
  selector: 'app-edit-request',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './request-edit.html',
  styleUrl: './request-edit.css'
})
export class EditRequest implements OnInit {

  private apiUrl = 'http://localhost:3000';

  request: RequestItem | null = null;

  editForm: FormGroup;

  loading = true;
  saving = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.editForm = this.fb.group({
      wasteType: [
        '',
        Validators.required
      ],

      quantity: [
        1,
        [
          Validators.required,
          Validators.min(1)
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
        ''
      ]
    });
  }

  ngOnInit(): void {
    console.log('EDIT REQUEST COMPONENT LOADED');

    this.loadRequest();
  }

  loadRequest(): void {
    console.log('START LOADING EDIT REQUEST');

    this.loading = true;
    this.errorMessage = '';

    const id = this.route.snapshot.paramMap.get('id');

    console.log('EDIT ID:', id);

    if (!id) {
      this.loading = false;
      this.errorMessage = 'Request ID not found.';
      return;
    }

    const url = `${this.apiUrl}/requests/${id}`;

    console.log('EDIT REQUEST URL:', url);

    this.http.get<RequestItem>(url).subscribe({
      next: (data) => {
        console.log('EDIT REQUEST DATA:', data);

        this.request = data;

        this.editForm.patchValue({
          wasteType: data.wasteType,
          quantity: data.quantity,
          pickupAddress: data.pickupAddress,
          preferredDate: this.formatDateForInput(
            data.preferredDate
          ),
          notes: data.notes || ''
        });

        this.loading = false;

        console.log('EDIT LOADING FINISHED');
      },

      error: (error) => {
        console.error(
          'EDIT REQUEST ERROR:',
          error
        );

        this.loading = false;

        this.errorMessage =
          'Could not load request details.';
      }
    });
  }

  formatDateForInput(date: string): string {
    if (!date) {
      return '';
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return '';
    }

    const year = parsedDate.getFullYear();

    const month = String(
      parsedDate.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      parsedDate.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  isInvalid(controlName: string): boolean {
    const control =
      this.editForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      (
        control.dirty ||
        control.touched
      )
    );
  }

  saveChanges(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    if (!this.request) {
      this.errorMessage =
        'Request data is not available.';
      return;
    }

    this.saving = true;

    const formValue = this.editForm.value;

    const updatedData = {
      wasteType: formValue.wasteType,
      quantity: Number(formValue.quantity),
      pickupAddress: formValue.pickupAddress,
      preferredDate: formValue.preferredDate,
      notes: formValue.notes || ''
    };

    console.log(
      'UPDATING REQUEST:',
      updatedData
    );

    this.http
      .patch<RequestItem>(
        `${this.apiUrl}/requests/${this.request.id}`,
        updatedData
      )
      .subscribe({
        next: (updatedRequest) => {
          console.log(
            'REQUEST UPDATED:',
            updatedRequest
          );

          this.request = updatedRequest;

          this.saving = false;

          this.successMessage =
            'Request updated successfully.';

          setTimeout(() => {
            this.router.navigate([
              '/request-details',
              updatedRequest.id
            ]);
          }, 800);
        },

        error: (error) => {
          console.error(
            'UPDATE ERROR:',
            error
          );

          this.saving = false;

          this.errorMessage =
            'Could not update the request.';
        }
      });
  }

  cancelEdit(): void {
    if (this.request) {
      this.router.navigate([
        '/request-details',
        this.request.id
      ]);
    } else {
      this.router.navigate([
        '/requests'
      ]);
    }
  }

  goToDashboard(): void {
    this.router.navigate([
      '/dashboard'
    ]);
  }
}
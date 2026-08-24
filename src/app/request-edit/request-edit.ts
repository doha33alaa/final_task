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
import { catchError, of, timeout } from 'rxjs';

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

      notes: ['']

    });

  }

  ngOnInit(): void {

    console.log('NEW EDIT REQUEST VERSION');

    this.loadRequest();

  }

  loadRequest(): void {

    this.request = null;
    this.errorMessage = '';
    this.successMessage = '';

    const id =
      this.route.snapshot.paramMap.get('id');

    console.log('REQUEST ID:', id);

    if (!id) {

      this.errorMessage =
        'Request ID not found.';

      return;

    }

    this.http
      .get<RequestItem>(
        `${this.apiUrl}/requests/${id}`
      )
      .pipe(

        timeout(5000),

        catchError(error => {

          console.error(
            'LOAD REQUEST ERROR:',
            error
          );

          this.errorMessage =
            'Could not load request details.';

          return of(null);

        })

      )
      .subscribe(data => {

        if (!data) {
          return;
        }

        console.log(
          'REQUEST LOADED:',
          data
        );

        this.request = data;

        this.editForm.patchValue({

          wasteType:
            data.wasteType || '',

          quantity:
            Number(data.quantity) || 1,

          pickupAddress:
            data.pickupAddress || '',

          preferredDate:
            this.formatDateForInput(
              data.preferredDate
            ),

          notes:
            data.notes || ''

        });

      });

  }

  formatDateForInput(date: string): string {

    if (!date) {
      return '';
    }

    if (
      /^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {

      return date;

    }

    const parsedDate =
      new Date(date);

    if (
      isNaN(parsedDate.getTime())
    ) {

      return '';

    }

    const year =
      parsedDate.getFullYear();

    const month =
      String(
        parsedDate.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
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

    this.errorMessage = '';
    this.successMessage = '';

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

    const value =
      this.editForm.value;

    const updatedData = {

      wasteType:
        value.wasteType,

      quantity:
        Number(value.quantity),

      pickupAddress:
        value.pickupAddress,

      preferredDate:
        value.preferredDate,

      notes:
        value.notes || ''

    };

    this.http
      .patch<RequestItem>(
        `${this.apiUrl}/requests/${this.request.id}`,
        updatedData
      )
      .pipe(

        timeout(5000),

        catchError(error => {

          console.error(
            'UPDATE ERROR:',
            error
          );

          this.saving = false;

          this.errorMessage =
            'Could not update the request.';

          return of(null);

        })

      )
      .subscribe(updatedRequest => {

        if (!updatedRequest) {
          return;
        }

        this.request =
          updatedRequest;

        this.saving = false;

        this.successMessage =
          'Request updated successfully.';

        setTimeout(() => {

          this.router.navigate([
            '/request-details',
            updatedRequest.id
          ]);

        }, 800);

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
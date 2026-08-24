import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, finalize, of, timeout } from 'rxjs';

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

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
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

    console.log('EDIT PAGE STARTED');

    this.loadRequest();

  }

  loadRequest(): void {

    console.log('START LOADING REQUEST');

    /*
      مهم جدًا:
      كل مرة نعمل load من البداية
    */

    this.loading = true;
    this.request = null;
    this.errorMessage = '';
    this.successMessage = '';

    const id = this.route.snapshot.paramMap.get('id');

    console.log('REQUEST ID:', id);

    if (!id) {

      this.loading = false;

      this.errorMessage =
        'Request ID not found.';

      this.cdr.detectChanges();

      return;
    }

    const url =
      `${this.apiUrl}/requests/${id}`;

    console.log(
      'GET REQUEST:',
      url
    );

    this.http
      .get<RequestItem>(url)
      .pipe(

        timeout(5000),

        catchError(error => {

          console.error(
            'GET REQUEST ERROR:',
            error
          );

          this.errorMessage =
            'Could not load request details.';

          return of(null);

        }),

        finalize(() => {

          /*
            أهم سطرين في الحل
          */

          this.loading = false;

          console.log(
            'REQUEST LOADING FINISHED'
          );

          /*
            إجبار Angular على تحديث الشاشة
          */

          this.cdr.detectChanges();

        })

      )
      .subscribe(data => {

        if (!data) {

          this.request = null;

          this.cdr.detectChanges();

          return;
        }

        console.log(
          'REQUEST LOADED:',
          data
        );

        /*
          نحفظ الـ request
        */

        this.request = data;

        /*
          نملأ الفورم
        */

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

        console.log(
          'FORM FILLED SUCCESSFULLY'
        );

        /*
          تحديث الشاشة فورًا
        */

        this.cdr.detectChanges();

      });

  }

  formatDateForInput(
    date: string
  ): string {

    if (!date) {
      return '';
    }

    /*
      لو التاريخ بالفعل بالشكل المطلوب
    */

    if (
      /^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {

      return date;

    }

    const parsedDate =
      new Date(date);

    if (
      isNaN(
        parsedDate.getTime()
      )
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

  isInvalid(
    controlName: string
  ): boolean {

    const control =
      this.editForm.get(
        controlName
      );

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

    const formValue =
      this.editForm.value;

    const updatedData = {

      wasteType:
        formValue.wasteType,

      quantity:
        Number(formValue.quantity),

      pickupAddress:
        formValue.pickupAddress,

      preferredDate:
        formValue.preferredDate,

      notes:
        formValue.notes || ''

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
      .pipe(

        timeout(5000),

        finalize(() => {

          this.saving = false;

          this.cdr.detectChanges();

        })

      )
      .subscribe({

        next: updatedRequest => {

          console.log(
            'REQUEST UPDATED:',
            updatedRequest
          );

          this.request =
            updatedRequest;

          this.successMessage =
            'Request updated successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {

            this.router.navigate([
              '/request-details',
              updatedRequest.id
            ]);

          }, 800);

        },

        error: error => {

          console.error(
            'UPDATE ERROR:',
            error
          );

          this.errorMessage =
            'Could not update the request.';

          this.cdr.detectChanges();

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
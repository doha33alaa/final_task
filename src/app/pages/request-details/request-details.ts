import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  catchError,
  finalize,
  of,
  timeout
} from 'rxjs';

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
  selector: 'app-request-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './request-details.html',
  styleUrl: './request-details.css'
})
export class RequestDetails implements OnInit {

  private apiUrl = 'http://localhost:3000';

  request: RequestItem | null = null;

  loading = true;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    console.log(
      'Request Details Page Loaded'
    );

    this.loadRequest();
  }

  loadRequest(): void {

    this.loading = true;
    this.errorMessage = '';
    this.request = null;

    this.cdr.detectChanges();

    const id =
      this.route.snapshot.paramMap.get('id');

    console.log(
      'ID from URL:',
      id
    );

    if (!id) {

      this.loading = false;

      this.errorMessage =
        'Request ID not found in URL.';

      this.cdr.detectChanges();

      return;
    }

    const url =
      `${this.apiUrl}/requests/${id}`;

    console.log(
      'Getting request from:',
      url
    );

    this.http
      .get<RequestItem>(url)
      .pipe(

        timeout(5000),

        catchError(error => {

          console.error(
            'ERROR LOADING REQUEST:',
            error
          );

          this.errorMessage =
            'Could not load request details. Please make sure json-server is running on port 3000.';

          this.loading = false;

          this.cdr.detectChanges();

          return of(null);

        }),

        finalize(() => {

          console.log(
            'Request finished'
          );

          this.loading = false;

          this.cdr.detectChanges();

        })

      )
      .subscribe({

        next: (data) => {

          console.log(
            'Request data received:',
            data
          );

          if (data) {

            this.request = data;

          }

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Subscribe error:',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Could not load request details.';

          this.cdr.detectChanges();

        }

      });
  }

  editRequest(): void {

    if (!this.request) {
      return;
    }

    this.router.navigate([
      '/requests/edit',
      this.request.id
    ]);
  }
  cancelRequest(): void {

    if (!this.request) {
      return;
    }

    if (
      this.request.status.toLowerCase()
      === 'cancelled'
    ) {
      return;
    }

    const confirmed = confirm(
      'Are you sure you want to cancel this request?'
    );

    if (!confirmed) {
      return;
    }

    this.http
      .patch<RequestItem>(
        `${this.apiUrl}/requests/${this.request.id}`,
        {
          status: 'cancelled'
        }
      )
      .pipe(

        timeout(5000),

        catchError(error => {

          console.error(
            'Cancel request error:',
            error
          );

          alert(
            'Could not cancel the request.'
          );

          return of(null);

        })

      )
      .subscribe(updatedRequest => {

        if (!updatedRequest) {
          return;
        }

        this.request =
          updatedRequest;

        this.cdr.detectChanges();

        alert(
          'Request cancelled successfully.'
        );

      });
  }
  getStatusClass(
    status: string
  ): string {

    switch (
      status.toLowerCase()
    ) {

      case 'pending':
        return 'bg-warning text-dark';

      case 'assigned':
        return 'bg-primary';

      case 'on-way':
      case 'on the way':
        return 'bg-info text-dark';

      case 'collected':
      case 'completed':
        return 'bg-success';

      case 'cancelled':
        return 'bg-danger';

      default:
        return 'bg-secondary';
    }
  }

  getActualQuantity(): number {

    if (!this.request) {
      return 0;
    }

    return (
      this.request.actualQuantity ||
      this.request.quantity ||
      0
    );
  }
  goToRequests(): void {

    this.router.navigate([
      '/requests'
    ]);
  }


  goToDashboard(): void {

    this.router.navigate([
      '/dashboard'
    ]);
  }

}

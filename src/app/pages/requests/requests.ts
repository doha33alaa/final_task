import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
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

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points: number;
}

@Component({
  selector: 'app-requests',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './requests.html',
  styleUrl: './requests.css'
})
export class Requests implements OnInit {

  private apiUrl = 'http://localhost:3000';

  requests: RequestItem[] = [];

  loading = false;
  loaded = false;
  errorMessage = '';

  currentPage = 1;
  pageSize = 5;

  activeTab = 'all';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.loading = true;
    this.loaded = false;
    this.errorMessage = '';
    this.requests = [];

    const userId = localStorage.getItem('userId');
    const email = localStorage.getItem('userEmail');

    if (userId) {
      this.getRequestsByUserId(Number(userId));
      return;
    }

    if (email) {
      this.getUserByEmail(email);
      return;
    }

    this.loading = false;
    this.loaded = true;
    this.errorMessage = 'Please login first.';
  }

  getUserByEmail(email: string): void {
    this.http
      .get<User[]>(
        `${this.apiUrl}/users?email=${encodeURIComponent(email)}`
      )
      .pipe(
        timeout(5000),
        catchError(() => {
          this.loading = false;
          this.loaded = true;
          this.errorMessage = 'Could not connect to the server.';
          this.cdr.detectChanges();
          return of([]);
        })
      )
      .subscribe(users => {

        if (users.length === 0) {
          this.loading = false;
          this.loaded = true;
          this.errorMessage = 'User not found.';
          this.cdr.detectChanges();
          return;
        }

        const user = users[0];

        localStorage.setItem(
          'userId',
          String(user.id)
        );

        this.getRequestsByUserId(user.id);
      });
  }

  getRequestsByUserId(userId: number): void {

    this.http
      .get<RequestItem[]>(
        `${this.apiUrl}/requests`
      )
      .pipe(
        timeout(5000),
        catchError(error => {

          console.error('Requests error:', error);

          this.loading = false;
          this.loaded = true;
          this.errorMessage =
            'Could not load requests from the server.';

          this.cdr.detectChanges();

          return of([]);
        })
      )
      .subscribe(data => {

        this.requests = data.filter(
          request =>
            Number(request.userId) === Number(userId)
        );

        this.currentPage = 1;

        this.loading = false;
        this.loaded = true;

        this.cdr.detectChanges();
      });
  }

  get filteredRequests(): RequestItem[] {

    if (this.activeTab === 'pending') {
      return this.requests.filter(
        request =>
          request.status.toLowerCase() === 'pending'
      );
    }

    if (this.activeTab === 'completed') {
      return this.requests.filter(
        request => {
          const status = request.status.toLowerCase();

          return (
            status === 'completed' ||
            status === 'collected'
          );
        }
      );
    }

    return this.requests;
  }

  get paginatedRequests(): RequestItem[] {
    const start =
      (this.currentPage - 1) * this.pageSize;

    return this.filteredRequests.slice(
      start,
      start + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.ceil(
      this.filteredRequests.length / this.pageSize
    );
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  get pendingCount(): number {
    return this.requests.filter(
      request =>
        request.status.toLowerCase() === 'pending'
    ).length;
  }

  get completedCount(): number {
    return this.requests.filter(
      request => {
        const status = request.status.toLowerCase();

        return (
          status === 'completed' ||
          status === 'collected'
        );
      }
    ).length;
  }

  changeTab(tab: string): void {
    this.activeTab = tab;
    this.currentPage = 1;
  }

  changePage(page: number): void {
    if (
      page >= 1 &&
      page <= this.totalPages
    ) {
      this.currentPage = page;
    }
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {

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

  viewDetails(id: number): void {
    this.router.navigate([
      '/request-details',
      id
    ]);
  }

  createRequest(): void {
    this.router.navigate([
      '/create-request'
    ]);
  }

  goToDashboard(): void {
    this.router.navigate([
      '/dashboard'
    ]);
  }
}
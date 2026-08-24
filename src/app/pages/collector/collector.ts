import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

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
  selector: 'app-collector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './collector.html',
  styleUrl: './collector.css'
})
export class Collector implements OnInit {

  private apiUrl = 'http://localhost:3000';

  requests: RequestItem[] = [];

  loading = true;
  errorMessage = '';

  totalRequests = 0;
  pendingRequests = 0;
  assignedRequests = 0;
  collectedRequests = 0;

  currentPage = 1;
  pageSize = 5;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http
      .get<RequestItem[]>(`${this.apiUrl}/requests`)
      .subscribe({
        next: (data) => {
          this.requests = data;
          this.calculateStatistics();
          this.loading = false;
        },
        error: (error) => {
          console.error('Collector requests error:', error);
          this.loading = false;
          this.errorMessage = 'Could not load collection requests.';
        }
      });
  }

  calculateStatistics(): void {
    this.totalRequests = this.requests.length;

    this.pendingRequests = this.requests.filter(
      request => request.status.toLowerCase() === 'pending'
    ).length;

    this.assignedRequests = this.requests.filter(
      request => request.status.toLowerCase() === 'assigned'
    ).length;

    this.collectedRequests = this.requests.filter(
      request => {
        const status = request.status.toLowerCase();

        return status === 'collected' || status === 'completed';
      }
    ).length;
  }

  get paginatedRequests(): RequestItem[] {
    const start = (this.currentPage - 1) * this.pageSize;

    return this.requests.slice(
      start,
      start + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.ceil(
      this.requests.length / this.pageSize
    );
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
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

  goToDashboard(): void {
    this.router.navigate([
      '/dashboard'
    ]);
  }

  refresh(): void {
    this.currentPage = 1;
    this.loadRequests();
  }
}
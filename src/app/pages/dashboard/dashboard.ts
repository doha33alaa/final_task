import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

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
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private apiUrl = 'http://localhost:3000';

  user: User | null = null;
  requests: RequestItem[] = [];

  loading = true;
  errorMessage = '';

  totalRequests = 0;
  pendingRequests = 0;
  collectedWaste = 0;
  recyclingPoints = 0;

  paper = 0;
  plastic = 0;
  glass = 0;
  metal = 0;
  electronics = 0;

  sidebarCollapsed = false;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.errorMessage = '';

    const email = localStorage.getItem('userEmail');

    if (!email) {
      this.loading = false;
      this.router.navigate(['/login']);
      return;
    }

    this.http
      .get<User[]>(
        `${this.apiUrl}/users?email=${encodeURIComponent(email)}`
      )
      .subscribe({
        next: (users) => {
          if (!users || users.length === 0) {
            this.loading = false;
            localStorage.removeItem('userId');
            localStorage.removeItem('userEmail');
            this.router.navigate(['/login']);
            return;
          }

          this.user = users[0];

          localStorage.setItem(
            'userId',
            String(this.user.id)
          );

          localStorage.setItem(
            'userEmail',
            this.user.email
          );

          localStorage.setItem(
            'userPoints',
            String(Number(this.user.points) || 0)
          );

          this.recyclingPoints =
            Number(this.user.points) || 0;

          this.loadRequests(this.user.id);
        },

        error: (error) => {
          console.error('Could not load user:', error);

          this.loading = false;
          this.errorMessage =
            'Could not load dashboard data.';
        }
      });
  }

  loadRequests(userId: number): void {
    this.http
      .get<RequestItem[]>(
        `${this.apiUrl}/requests?userId=${userId}`
      )
      .subscribe({
        next: (data) => {
          this.requests = data || [];
          this.calculateStatistics();
          this.loading = false;
        },

        error: (error) => {
          console.error('Could not load requests:', error);

          this.requests = [];
          this.calculateStatistics();
          this.loading = false;
        }
      });
  }

  calculateStatistics(): void {
    this.totalRequests =
      this.requests.length;

    this.pendingRequests =
      this.requests.filter(
        request =>
          request.status?.toLowerCase() === 'pending'
      ).length;

    this.collectedWaste =
      this.requests.reduce(
        (total, request) => {
          const quantity =
            Number(request.actualQuantity) > 0
              ? Number(request.actualQuantity)
              : Number(request.quantity) || 0;

          return total + quantity;
        },
        0
      );

    this.paper =
      this.getWasteQuantity('Paper');

    this.plastic =
      this.getWasteQuantity('Plastic');

    this.glass =
      this.getWasteQuantity('Glass');

    this.metal =
      this.getWasteQuantity('Metal');

    this.electronics =
      this.getWasteQuantity('Electronics');
  }

  getWasteQuantity(type: string): number {
    return this.requests
      .filter(
        request =>
          request.wasteType?.toLowerCase() ===
          type.toLowerCase()
      )
      .reduce(
        (total, request) => {
          const quantity =
            Number(request.actualQuantity) > 0
              ? Number(request.actualQuantity)
              : Number(request.quantity) || 0;

          return total + quantity;
        },
        0
      );
  }

  getProgress(): number {
    const goal = 200;

    if (this.collectedWaste <= 0) {
      return 0;
    }

    return Math.min(
      Math.round(
        (this.collectedWaste / goal) * 100
      ),
      100
    );
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'status-pending';

      case 'collected':
        return 'status-collected';

      case 'assigned':
        return 'status-assigned';

      case 'completed':
        return 'status-completed';

      case 'on-way':
      case 'on way':
        return 'status-on-way';

      default:
        return 'status-pending';
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed =
      !this.sidebarCollapsed;
  }

  goToRequests(): void {
    this.router.navigate(['/requests']);
  }

  goToCreateRequest(): void {
    this.router.navigate(['/create-request']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToRewards(): void {
    this.router.navigate(['/rewards']);
  }

  goToCollector(): void {
    this.router.navigate(['/collector']);
  }

  goToNotifications(): void {
    this.router.navigate(['/notifications']);
  }

  goToMyPoints(): void {
    this.router.navigate(['/my-points']);
  }

  goToFaq(): void {
    this.router.navigate(['/faq']);
  }

  goToContactUs(): void {
    this.router.navigate(['/contact-us']);
  }

  goToRecyclingCenters(): void {
    this.router.navigate(['/recycling-centers']);
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userPoints');

    this.router.navigate(['/login']);
  }
}
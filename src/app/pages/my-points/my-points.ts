import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, of, timeout } from 'rxjs';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points: number;
}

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

interface PointHistory {
  date: string;
  description: string;
  points: number;
  type: 'earned' | 'redeemed';
}

@Component({
  selector: 'app-my-points',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-points.html',
  styleUrl: './my-points.css'
})
export class MyPoints implements OnInit {

  private apiUrl = 'http://localhost:3000';

  user: User = {
    id: 0,
    name: '',
    email: '',
    role: 'citizen',
    points: Number(localStorage.getItem('userPoints')) || 0
  };

  requests: RequestItem[] = [];

  // IMPORTANT:
  // Never block the page.
  loading = false;

  errorMessage = '';

  totalEarned = 0;
  totalRedeemed = 0;

  pointHistory: PointHistory[] = [];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {

    // Page opens immediately.
    this.loading = false;

    // API works in background.
    this.loadUser();

  }

  loadUser(): void {

    const userId = localStorage.getItem('userId');

    // No user?
    // Keep page visible.
    if (!userId) {
      return;
    }

    this.http
      .get<User>(
        `${this.apiUrl}/users/${userId}`
      )
      .pipe(
        timeout(3000),

        catchError(error => {

          console.error(
            'User error:',
            error
          );

          return of(null);

        })
      )
      .subscribe(user => {

        if (!user) {
          return;
        }

        this.user = {
          ...user,
          points: Number(user.points) || 0
        };

        localStorage.setItem(
          'userPoints',
          String(this.user.points)
        );

        // Load requests after user.
        this.loadRequests();

      });
  }

  loadRequests(): void {

    if (!this.user.id) {
      return;
    }

    this.http
      .get<RequestItem[]>(
        `${this.apiUrl}/requests?userId=${this.user.id}`
      )
      .pipe(
        timeout(3000),

        catchError(error => {

          console.error(
            'Requests error:',
            error
          );

          // If requests fail,
          // just show empty history.
          return of([]);

        })
      )
      .subscribe(requests => {

        this.requests =
          Array.isArray(requests)
            ? requests
            : [];

        this.calculatePoints();

      });
  }

  calculatePoints(): void {

    this.totalEarned = this.requests
      .filter(request => {

        const status =
          String(request.status || '')
            .trim()
            .toLowerCase();

        return (
          status === 'completed' ||
          status === 'collected'
        );

      })
      .reduce(
        (total, request) =>
          total +
          (Number(request.points) || 0),
        0
      );

    if (this.totalEarned === 0) {
      this.totalEarned = this.user.points;
    }

    this.totalRedeemed = 0;

    this.pointHistory = this.requests
      .filter(request => {

        const status =
          String(request.status || '')
            .trim()
            .toLowerCase();

        return (
          status === 'completed' ||
          status === 'collected'
        );

      })
      .map(request => ({

        date: request.preferredDate || '',

        description:
          `Recycling ${request.wasteType || 'Waste'} - ${Number(request.quantity) || 0} kg`,

        points:
          Number(request.points) || 0,

        type: 'earned' as const

      }));

  }

  get availablePoints(): number {

    return Number(this.user.points) || 0;

  }

  get nextRewardPoints(): number {

    const rewards = [
      50,
      100,
      150,
      200,
      250,
      300,
      400,
      500
    ];

    return (
      rewards.find(
        points =>
          points > this.availablePoints
      ) || 500
    );

  }

  get pointsToNextReward(): number {

    return Math.max(
      this.nextRewardPoints -
      this.availablePoints,
      0
    );

  }

  get progressPercentage(): number {

    if (this.nextRewardPoints <= 0) {
      return 100;
    }

    return Math.min(
      (
        this.availablePoints /
        this.nextRewardPoints
      ) * 100,
      100
    );

  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goToRewards(): void {
    this.router.navigate(['/rewards']);
  }

}
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points?: number;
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
    points: 0
  };

  requests: RequestItem[] = [];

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
    this.loadUser();
  }

  loadUser(): void {

    this.errorMessage = '';

    const userId = localStorage.getItem('userId');
    const email = localStorage.getItem('userEmail');

    console.log('My Points userId:', userId);
    console.log('My Points email:', email);

    if (userId) {
      this.getUserById(userId);
      return;
    }

    if (email) {
      this.getUserByEmail(email);
      return;
    }

    this.errorMessage = 'Please login first.';
  }

  getUserById(id: string): void {

    this.http
      .get<User>(`${this.apiUrl}/users/${id}`)
      .subscribe({

        next: (user) => {

          console.log(
            'My Points current user:',
            user
          );

          this.user = {
            ...user,
            points: Number(user.points) || 0
          };

          console.log(
            'My Points available:',
            this.user.points
          );

          this.calculatePoints();
          this.loadRequests();

        },

        error: (error) => {

          console.error(
            'My Points user error:',
            error
          );

          this.errorMessage =
            'Could not load your points.';

        }

      });
  }

  getUserByEmail(email: string): void {

    this.http
      .get<User[]>(
        `${this.apiUrl}/users?email=${encodeURIComponent(email)}`
      )
      .subscribe({

        next: (users) => {

          console.log(
            'My Points users:',
            users
          );

          if (!users || users.length === 0) {

            this.errorMessage =
              'User not found.';

            return;
          }

          this.user = {
            ...users[0],
            points: Number(users[0].points) || 0
          };

          localStorage.setItem(
            'userId',
            String(this.user.id)
          );

          console.log(
            'My Points available:',
            this.user.points
          );

          this.calculatePoints();
          this.loadRequests();

        },

        error: (error) => {

          console.error(
            'My Points email error:',
            error
          );

          this.errorMessage =
            'Could not connect to the server.';

        }

      });
  }

  loadRequests(): void {

    this.http
      .get<RequestItem[]>(
        `${this.apiUrl}/requests?userId=${this.user.id}`
      )
      .subscribe({

        next: (requests) => {

          this.requests = Array.isArray(requests)
            ? requests
            : [];

          this.calculatePoints();

          this.loading = false;

        },

        error: (error) => {

          console.error(
            'My Points requests error:',
            error
          );

          this.requests = [];

          this.pointHistory = [];

          this.totalEarned = 0;

          this.totalRedeemed = 0;

          this.loading = false;

        }

      });
  }

  calculatePoints(): void {

    this.user.points =
      Number(this.user.points) || 0;

    const completedRequests =
      this.requests.filter(request => {

        const status =
          String(request?.status ?? '')
            .trim()
            .toLowerCase();

        return (
          status === 'completed' ||
          status === 'collected'
        );

      });

    this.totalEarned =
      completedRequests.reduce(
        (total, request) => {

          return total +
            (Number(request?.points) || 0);

        },
        0
      );

    this.totalRedeemed =
      Math.max(
        this.totalEarned -
        this.user.points,
        0
      );

    this.pointHistory =
      completedRequests
        .map(request => ({

          date:
            request?.preferredDate || '',

          description:
            `Recycling ${request?.wasteType || 'Waste'} - ${Number(request?.quantity) || 0} kg`,

          points:
            Number(request?.points) || 0,

          type:
            'earned' as const

        }))
        .sort((a, b) => {

          const dateA =
            new Date(a.date).getTime() || 0;

          const dateB =
            new Date(b.date).getTime() || 0;

          return dateB - dateA;

        });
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

    const next =
      rewards.find(
        points =>
          points > this.availablePoints
      );

    return next || 500;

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

    this.router.navigate([
      '/dashboard'
    ]);

  }

  goToRewards(): void {

    this.router.navigate([
      '/rewards'
    ]);

  }
}
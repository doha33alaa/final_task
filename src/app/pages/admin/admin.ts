import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points?: number;
}

interface WasteRequest {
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

interface WasteCategory {
  id: number;
  name: string;
  pointsPerKg: number;
  description: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {

  private apiUrl = 'http://localhost:3000';

  users: User[] = [];
  requests: WasteRequest[] = [];
  wasteCategories: WasteCategory[] = [];

  loading = false;
  errorMessage = '';

  pointsToAdd: { [key: number]: number | null } = {};
  addingPoints: { [key: number]: boolean } = {};
  pointsMessage: { [key: number]: string } = {};

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.errorMessage = '';

    this.http
      .get<User[]>(`${this.apiUrl}/users`)
      .subscribe({
        next: users => {
          this.users = users;
        },
        error: error => {
          console.error('Users error:', error);
          this.errorMessage = 'Unable to load users.';
        }
      });

    this.http
      .get<WasteRequest[]>(`${this.apiUrl}/requests`)
      .subscribe({
        next: requests => {
          this.requests = requests;
        },
        error: error => {
          console.error('Requests error:', error);
          this.errorMessage = 'Unable to load requests.';
        }
      });

    this.http
      .get<WasteCategory[]>(`${this.apiUrl}/wasteCategories`)
      .subscribe({
        next: categories => {
          this.wasteCategories = categories;
        },
        error: error => {
          console.error('Waste categories error:', error);
          this.errorMessage = 'Unable to load waste categories.';
        }
      });
  }

  get citizens(): User[] {
    return this.users.filter(
      user => user.role === 'citizen'
    );
  }

  get totalCitizens(): number {
    return this.citizens.length;
  }

  get totalRequests(): number {
    return this.requests.length;
  }

  get pendingRequests(): number {
    return this.requests.filter(
      request => request.status === 'pending'
    ).length;
  }

  get completedRequests(): number {
    return this.requests.filter(
      request => request.status === 'completed'
    ).length;
  }

  get cancelledRequests(): number {
    return this.requests.filter(
      request => request.status === 'cancelled'
    ).length;
  }

  getUserName(userId: number): string {

    const user = this.users.find(
      user => user.id === userId
    );

    return user?.name || 'Unknown User';
  }

  addPoints(user: User): void {

    const points = Number(
      this.pointsToAdd[user.id]
    );

    if (!points || points <= 0) {

      this.pointsMessage[user.id] =
        'Enter a valid number of points.';

      return;
    }

    this.addingPoints[user.id] = true;
    this.pointsMessage[user.id] = '';

    const currentPoints = user.points || 0;
    const newPoints = currentPoints + points;

    this.http
      .patch<User>(
        `${this.apiUrl}/users/${user.id}`,
        {
          points: newPoints
        }
      )
      .subscribe({

        next: updatedUser => {

          user.points = updatedUser.points;

          this.pointsToAdd[user.id] = null;

          this.pointsMessage[user.id] =
            `${points} points added successfully.`;

          this.addingPoints[user.id] = false;

        },

        error: error => {

          console.error(
            'Add points error:',
            error
          );

          this.pointsMessage[user.id] =
            'Unable to add points.';

          this.addingPoints[user.id] = false;

        }

      });
  }

  logout(): void {

    localStorage.removeItem('accessToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userPoints');

    this.router.navigate(['/login']);
  }
}
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points: number;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  private apiUrl = 'http://localhost:3000';

  user: User | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = false;
    this.errorMessage = '';

    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    const userRole = localStorage.getItem('userRole');
    const userPoints = localStorage.getItem('userPoints');

    if (userName && userEmail) {
      this.user = {
        id: Number(userId || 0),
        name: userName,
        email: userEmail,
        role: userRole || 'citizen',
        points: Number(userPoints || 0)
      };

      return;
    }

    if (userId) {
      this.getUserById(userId);
      return;
    }

    if (userEmail) {
      this.getUserByEmail(userEmail);
      return;
    }

    this.errorMessage = 'Please login first.';
  }

  getUserById(userId: string): void {
    this.http
      .get<User>(`${this.apiUrl}/users/${userId}`)
      .subscribe({
        next: (user) => {
          this.setUser(user);
        },
        error: (error) => {
          console.error('Profile error:', error);
          this.errorMessage = 'Could not load your profile.';
          this.loading = false;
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
          if (users.length === 0) {
            this.errorMessage = 'User not found.';
            this.loading = false;
            return;
          }

          this.setUser(users[0]);
        },
        error: (error) => {
          console.error('Profile error:', error);
          this.errorMessage = 'Could not load your profile.';
          this.loading = false;
        }
      });
  }

  setUser(user: User): void {
    this.user = user;

    localStorage.setItem('userId', String(user.id));
    localStorage.setItem('userName', user.name);
    localStorage.setItem('userEmail', user.email);
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('userPoints', String(user.points || 0));

    this.loading = false;
  }

  getInitials(): string {
    if (!this.user?.name) {
      return 'U';
    }

    return this.user.name
      .split(' ')
      .filter(name => name.length > 0)
      .map(name => name.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goToRequests(): void {
    this.router.navigate(['/requests']);
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userPoints');

    this.router.navigate(['/login']);
  }
}
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {

  private apiUrl = 'http://localhost:3000';

  notifications: NotificationItem[] = [];
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.http
      .get<NotificationItem[]>(`${this.apiUrl}/notifications`)
      .subscribe({
        next: (data) => {
          this.notifications = data || [];
          console.log('Notifications:', this.notifications);
        },
        error: (error) => {
          console.error('Notifications error:', error);
          this.errorMessage = 'Could not load notifications.';
        }
      });
  }

  get unreadCount(): number {
    return this.notifications.filter(
      notification => !notification.read
    ).length;
  }

  getNotificationIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'success':
        return 'bx-check-circle';

      case 'warning':
        return 'bx-error';

      case 'request':
        return 'bx-recycle';

      case 'collection':
        return 'bx-truck';

      default:
        return 'bx-bell';
    }
  }

  markAsRead(notification: NotificationItem): void {
    if (notification.read) {
      return;
    }

    this.http
      .patch<NotificationItem>(
        `${this.apiUrl}/notifications/${notification.id}`,
        { read: true }
      )
      .subscribe({
        next: (updated) => {
          notification.read = updated.read;
        },
        error: (error) => {
          console.error(error);
        }
      });
  }

  markAllAsRead(): void {
    this.notifications
      .filter(notification => !notification.read)
      .forEach(notification => {
        this.markAsRead(notification);
      });
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
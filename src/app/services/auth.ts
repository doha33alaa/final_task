import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';

interface AuthResponse {
  accessToken: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points?: number;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: string;
  points?: number;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  login(
    email: string,
    password: string
  ): Observable<User> {

    return this.http
      .post<AuthResponse>(
        `${this.apiUrl}/login`,
        {
          email,
          password
        }
      )
      .pipe(
        switchMap(response => {

          localStorage.setItem(
            'accessToken',
            response.accessToken
          );

          return this.http.get<User[]>(
            `${this.apiUrl}/users?email=${encodeURIComponent(email)}`
          );
        }),
        switchMap(users => {

          const user = users[0];

          if (!user) {
            throw new Error('User not found');
          }

          localStorage.setItem(
            'userId',
            String(user.id)
          );

          localStorage.setItem(
            'userEmail',
            user.email
          );

          localStorage.setItem(
            'userRole',
            user.role
          );

          localStorage.setItem(
            'userName',
            user.name
          );

          if (user.points !== undefined) {
            localStorage.setItem(
              'userPoints',
              String(user.points)
            );
          } else {
            localStorage.removeItem('userPoints');
          }

          return new Observable<User>(subscriber => {
            subscriber.next(user);
            subscriber.complete();
          });
        })
      );
  }

  register(
    data: RegisterData
  ): Observable<AuthResponse> {

    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      {
        ...data,
        role: 'citizen',
        points: 0
      }
    );
  }
}
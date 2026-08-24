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

interface Reward {
  id: number;
  title: string;
  description: string;
  points: number;
  image: string;
}

@Component({
  selector: 'app-rewards',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rewards.html',
  styleUrl: './rewards.css'
})
export class Rewards implements OnInit {

  private apiUrl = 'http://localhost:3000';

  user: User = {
    id: 0,
    name: '',
    email: '',
    role: 'citizen',
    points: 0
  };

  loading = false;

  errorMessage = '';

  redeemMessage = '';

  redeemSuccess = false;

  rewards: Reward[] = [

    {
      id: 1,
      title: '10% Discount',
      description:
        'Get 10% discount from one of our partner stores.',
      points: 50,
      image: 'images/rewards/discount.png'
    },

    {
      id: 2,
      title: 'Free Coffee',
      description:
        'Enjoy a free coffee from a participating cafe.',
      points: 100,
      image: 'images/rewards/coffee.png'
    },

    {
      id: 3,
      title: 'Shopping Voucher',
      description:
        'Get a 100 EGP shopping voucher.',
      points: 200,
      image: 'images/rewards/shopping.png'
    },

    {
      id: 4,
      title: 'Reusable Bottle',
      description:
        'A reusable bottle to support an eco-friendly lifestyle.',
      points: 250,
      image: 'images/rewards/bottle.png'
    },

    {
      id: 5,
      title: 'Small Plant',
      description:
        'Take home a beautiful plant and make your space greener.',
      points: 300,
      image: 'images/rewards/plant.png'
    },

    {
      id: 6,
      title: 'Eco Tote Bag',
      description:
        'A reusable eco-friendly shopping bag.',
      points: 150,
      image: 'images/rewards/bag.png'
    },

    {
      id: 7,
      title: 'Cinema Ticket',
      description:
        'Enjoy a movie ticket as a reward for recycling.',
      points: 400,
      image: 'images/rewards/cinema.png'
    },

    {
      id: 8,
      title: 'Bluetooth Headphones',
      description:
        'Premium Bluetooth headphones for our top recyclers.',
      points: 500,
      image: 'images/rewards/headphones.png'
    }

  ];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUser();
  }

  loadUser(): void {

    this.errorMessage = '';

    const userId =
      localStorage.getItem('userId');

    const email =
      localStorage.getItem('userEmail');

    console.log(
      'Rewards userId:',
      userId
    );

    console.log(
      'Rewards email:',
      email
    );

    if (userId) {

      this.getUserById(userId);

      return;
    }

    if (email) {

      this.getUserByEmail(email);

      return;
    }

    this.errorMessage =
      'Please login first.';
  }

  getUserById(id: string): void {

    this.http
      .get<User>(
        `${this.apiUrl}/users/${id}`
      )
      .subscribe({

        next: (user) => {

          console.log(
            'Rewards current user:',
            user
          );

          this.user = {

            ...user,

            points:
              Number(user.points) || 0

          };

          console.log(
            'Rewards points:',
            this.user.points
          );

        },

        error: (error) => {

          console.error(
            'Rewards user error:',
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
            'Rewards users:',
            users
          );

          if (
            !users ||
            users.length === 0
          ) {

            this.errorMessage =
              'User not found.';

            return;
          }

          this.user = {

            ...users[0],

            points:
              Number(users[0].points) || 0

          };

          localStorage.setItem(
            'userId',
            String(this.user.id)
          );

          console.log(
            'Rewards points:',
            this.user.points
          );

        },

        error: (error) => {

          console.error(
            'Rewards email error:',
            error
          );

          this.errorMessage =
            'Could not connect to the server.';

        }

      });
  }

  canRedeem(
    reward: Reward
  ): boolean {

    return (
      (Number(this.user.points) || 0)
      >= reward.points
    );

  }

  getMissingPoints(
    reward: Reward
  ): number {

    return Math.max(

      reward.points -
      (Number(this.user.points) || 0),

      0

    );

  }

  redeemReward(
    reward: Reward
  ): void {

    this.redeemMessage = '';

    this.redeemSuccess = false;

    if (
      !this.canRedeem(reward)
    ) {

      this.redeemMessage =
        `You need ${this.getMissingPoints(reward)} more points to redeem this reward.`;

      return;
    }

    const currentPoints =
      Number(this.user.points) || 0;

    const newPoints =
      currentPoints - reward.points;

    this.http
      .patch<User>(
        `${this.apiUrl}/users/${this.user.id}`,
        {
          points: newPoints
        }
      )
      .subscribe({

        next: (updatedUser) => {

          this.user = {

            ...updatedUser,

            points:
              Number(updatedUser.points) || 0

          };

          this.redeemSuccess = true;

          this.redeemMessage =
            `${reward.title} redeemed successfully!`;

        },

        error: (error) => {

          console.error(
            'Redeem reward error:',
            error
          );

          this.redeemMessage =
            'Could not redeem this reward.';

        }

      });
  }

  goToDashboard(): void {

    this.router.navigate([
      '/dashboard'
    ]);

  }

  goToMyPoints(): void {

    this.router.navigate([
      '/my-points'
    ]);

  }
}
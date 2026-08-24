import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  points?: number;
}

@Component({
  selector: 'app-citizen-points',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './citizen-points.html',
  styleUrl: './citizen-points.css'
})
export class CitizenPoints {

  @Input() user!: User;
  @Input() adding = false;
  @Input() message = '';

  @Output() addPointsEvent = new EventEmitter<number>();

  points: number | null = null;

  addPoints(): void {

    if (!this.points || this.points <= 0) {
      return;
    }

    this.addPointsEvent.emit(this.points);
    this.points = null;
  }
}
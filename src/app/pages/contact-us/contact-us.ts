import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.css'
})
export class ContactUs {

  name = '';
  email = '';
  subject = '';
  message = '';

  sent = false;

  constructor(
    private router: Router
  ) {}

  sendMessage(): void {
    if (
      !this.name.trim() ||
      !this.email.trim() ||
      !this.subject.trim() ||
      !this.message.trim()
    ) {
      return;
    }

    this.sent = true;

    this.name = '';
    this.email = '';
    this.subject = '';
    this.message = '';
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
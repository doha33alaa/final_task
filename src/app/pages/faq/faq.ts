import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './faq.html',
  styleUrl: './faq.css'
})
export class Faq {}
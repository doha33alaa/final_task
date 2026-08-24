import { Component } from '@angular/core';
import { RegisterForm } from './components/register-form/register-form';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RegisterForm],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {}
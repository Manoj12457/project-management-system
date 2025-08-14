import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card fade-in">
        <div class="login-header">
          <h1><i class="fas fa-tasks"></i> ProjectHub</h1>
          <p>Sign in to your account</p>
        </div>
        
        <form (ngSubmit)="onSubmit()" #loginForm="ngForm" class="login-form">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="credentials.email"
              required
              email
              #email="ngModel"
              class="form-control"
              placeholder="Enter your email"
            >
            <div *ngIf="email.invalid && email.touched" class="error-message">
              <small *ngIf="email.errors?.['required']">Email is required</small>
              <small *ngIf="email.errors?.['email']">Please enter a valid email</small>
            </div>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="credentials.password"
              required
              minlength="6"
              #password="ngModel"
              class="form-control"
              placeholder="Enter your password"
            >
            <div *ngIf="password.invalid && password.touched" class="error-message">
              <small *ngIf="password.errors?.['required']">Password is required</small>
              <small *ngIf="password.errors?.['minlength']">Password must be at least 6 characters</small>
            </div>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              [disabled]="loginForm.invalid || isLoading"
              class="btn btn-primary w-100"
            >
              <i *ngIf="isLoading" class="fas fa-spinner fa-spin"></i>
              <i *ngIf="!isLoading" class="fas fa-sign-in-alt"></i>
              {{ isLoading ? 'Signing in...' : 'Sign In' }}
            </button>
          </div>
        </form>

        <div class="login-footer">
          <p>Don't have an account? <a href="/register" class="link">Sign up</a></p>
        </div>

        <div class="demo-credentials">
          <h4>Demo Credentials:</h4>
            <p><strong>Email:</strong> demo&#64;example.com</p>
          <p><strong>Password:</strong> password123</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .login-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      padding: 40px;
      width: 100%;
      max-width: 400px;
    }

    .login-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .login-header h1 {
      color: #1a202c;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .login-header h1 i {
      color: #667eea;
      margin-right: 8px;
    }

    .login-header p {
      color: #718096;
      font-size: 16px;
    }

    .form-group {
      margin-bottom: 24px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #2d3748;
    }

    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 16px;
      transition: all 0.3s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .error-message {
      margin-top: 8px;
    }

    .error-message small {
      color: #e53e3e;
      font-size: 14px;
    }

    .form-actions {
      margin-bottom: 24px;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .login-footer {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .link {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
    }

    .link:hover {
      text-decoration: underline;
    }

    .demo-credentials {
      margin-top: 24px;
      padding: 16px;
      background: #f7fafc;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .demo-credentials h4 {
      margin-bottom: 8px;
      color: #2d3748;
      font-size: 14px;
    }

    .demo-credentials p {
      margin: 4px 0;
      font-size: 13px;
      color: #4a5568;
    }

    @media (max-width: 480px) {
      .login-card {
        padding: 24px;
      }
    }
  `]
})
export class LoginComponent {
  credentials: LoginRequest = {
    email: '',
    password: ''
  };
  
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    
    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Login failed:', error);
      }
    });
  }
}
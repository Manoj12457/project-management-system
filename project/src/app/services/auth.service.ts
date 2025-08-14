import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    // Mock login - replace with actual API call
    const mockUser: User = {
      id: '1',
      email: credentials.email,
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.Manager,
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const authResponse: AuthResponse = {
      token: 'mock-jwt-token',
      user: mockUser,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    };

    localStorage.setItem('currentUser', JSON.stringify(mockUser));
    localStorage.setItem('token', authResponse.token);
    this.currentUserSubject.next(mockUser);

    return of(authResponse);
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    // Mock registration - replace with actual API call
    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role || UserRole.Member,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const authResponse: AuthResponse = {
      token: 'mock-jwt-token',
      user: mockUser,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };

    localStorage.setItem('currentUser', JSON.stringify(mockUser));
    localStorage.setItem('token', authResponse.token);
    this.currentUserSubject.next(mockUser);

    return of(authResponse);
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }
}
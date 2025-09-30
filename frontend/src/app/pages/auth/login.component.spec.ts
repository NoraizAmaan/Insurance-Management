import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService, User } from '../../core/auth/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthService: jasmine.SpyObj<AuthService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;

  const mockUser: User = {
    _id: 'user123',
    name: 'Test User',
    email: 'test@example.com',
    role: 'customer'
  };

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AuthService', ['login']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const activatedRouteSpy = jasmine.createSpyObj('ActivatedRoute', [], {
      snapshot: { params: {}, queryParams: {} }
    });

    await TestBed.configureTestingModule({
      imports: [LoginComponent, RouterTestingModule.withRoutes([]), NoopAnimationsModule],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .overrideComponent(LoginComponent, {
      set: {
        template: `
          <div class="login-container">
            <div class="login-card">
              <h1>Login</h1>
              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="form-group">
                  <label for="email">Email</label>
                  <input type="email" id="email" formControlName="email" placeholder="Enter your email">
                </div>
                <div class="form-group">
                  <label for="password">Password</label>
                  <input type="password" id="password" formControlName="password" placeholder="Enter your password">
                </div>
                <button type="submit" [disabled]="form.invalid || loading">
                  {{ loading ? 'Signing in...' : 'Sign In' }}
                </button>
              </form>
              
              <div class="register-link">
                <p>Don't have an account? <a href="/register">Create one here</a></p>
              </div>
            </div>
          </div>
        `
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    mockAuthService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    mockActivatedRoute = TestBed.inject(ActivatedRoute) as jasmine.SpyObj<ActivatedRoute>;
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.form.get('email')?.value).toBe('');
    expect(component.form.get('password')?.value).toBe('');
  });

  it('should validate required fields', () => {
    const emailControl = component.form.get('email');
    const passwordControl = component.form.get('password');

    expect(emailControl?.hasError('required')).toBeTruthy();
    expect(passwordControl?.hasError('required')).toBeTruthy();
  });

  it('should validate email format', () => {
    const emailControl = component.form.get('email');

    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTruthy();

    emailControl?.setValue('valid@example.com');
    expect(emailControl?.hasError('email')).toBeFalsy();
  });

  it('should not submit with invalid form', () => {
    component.form.patchValue({
      email: 'invalid-email',
      password: ''
    });

    component.submit();

    expect(mockAuthService.login).not.toHaveBeenCalled();
  });

  it('should submit with valid form', () => {
    mockAuthService.login.and.returnValue(of({ token: 'mock-token', user: mockUser }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    component.submit();

    expect(mockAuthService.login).toHaveBeenCalledWith('test@example.com', 'password123');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should handle login error', () => {
    mockAuthService.login.and.returnValue(throwError({ error: { message: 'Invalid credentials' } }));

    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    component.submit();

    expect(component.error).toBe('Invalid credentials');
    expect(component.loading).toBeFalse();
  });

  it('should handle login error without message', () => {
    mockAuthService.login.and.returnValue(throwError('Login failed'));

    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    component.submit();

    expect(component.error).toBe('Login failed..Invalid Credentials');
    expect(component.loading).toBeFalse();
  });

  it('should set loading state during submission', () => {
    mockAuthService.login.and.returnValue(of({ token: 'mock-token', user: mockUser }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    component.submit();

    expect(component.loading).toBeFalse(); // Should be false after completion
  });

  it('should have proper form structure', () => {
    expect(component.form.get('email')).toBeTruthy();
    expect(component.form.get('password')).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.loading).toBeFalse();
    expect(component.error).toBe('');
  });

  it('should handle form submission with empty form', () => {
    component.submit();

    expect(mockAuthService.login).not.toHaveBeenCalled();
    expect(component.loading).toBeFalse();
  });

  it('should validate form on input change', () => {
    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    expect(component.form.valid).toBeTruthy();
  });

  it('should navigate to home page on successful login', () => {
    mockAuthService.login.and.returnValue(of({ token: 'mock-token', user: mockUser }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      email: 'test@example.com',
      password: 'password123'
    });

    component.submit();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });
});
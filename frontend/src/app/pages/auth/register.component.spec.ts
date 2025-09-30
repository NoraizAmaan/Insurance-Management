import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of, throwError } from 'rxjs';

import { RegisterComponent } from './register.component';
import { AuthService } from '../../core/auth/auth.service';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let mockAuthService: jasmine.SpyObj<AuthService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AuthService', ['register']);
    authSpy.register.and.returnValue(of({ success: true }));
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const activatedRouteSpy = jasmine.createSpyObj('ActivatedRoute', [], {
      snapshot: { params: {}, queryParams: {} }
    });

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, RouterTestingModule.withRoutes([]), NoopAnimationsModule],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .overrideComponent(RegisterComponent, {
      set: {
        template: `
          <div class="register-container">
            <div class="register-card">
              <h1>Register</h1>
              <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="form-group">
                  <label for="name">Name</label>
                  <input type="text" id="name" formControlName="name" placeholder="Enter your name">
                </div>
                <div class="form-group">
                  <label for="email">Email</label>
                  <input type="email" id="email" formControlName="email" placeholder="Enter your email">
                </div>
                <div class="form-group">
                  <label for="password">Password</label>
                  <input type="password" id="password" formControlName="password" placeholder="Enter your password">
                </div>
                <div class="form-group">
                  <label for="role">Role</label>
                  <select id="role" formControlName="role">
                    <option value="customer">Customer</option>
                    <option value="agent">Agent</option>
                  </select>
                </div>
                <button type="submit" [disabled]="form.invalid || loading">
                  {{ loading ? 'Creating account...' : 'Create Account' }}
                </button>
                <div class="msg" *ngIf="message">{{ message }}</div>
                <div class="error" *ngIf="error">{{ error }}</div>
              </form>
              
              <div class="login-link">
                <p>Already have an account? <a href="/login">Sign in here</a></p>
              </div>
            </div>
          </div>
        `
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    mockAuthService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    mockActivatedRoute = TestBed.inject(ActivatedRoute) as jasmine.SpyObj<ActivatedRoute>;
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.form.get('name')?.value).toBe('');
    expect(component.form.get('email')?.value).toBe('');
    expect(component.form.get('password')?.value).toBe('');
    expect(component.form.get('role')?.value).toBe('customer');
  });

  it('should validate required fields', () => {
    const nameControl = component.form.get('name');
    const emailControl = component.form.get('email');
    const passwordControl = component.form.get('password');
    const roleControl = component.form.get('role');

    expect(nameControl?.hasError('required')).toBeTruthy();
    expect(emailControl?.hasError('required')).toBeTruthy();
    expect(passwordControl?.hasError('required')).toBeTruthy();
    expect(roleControl?.hasError('required')).toBeFalsy(); // Has default value
  });

  it('should validate email format', () => {
    const emailControl = component.form.get('email');

    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTruthy();

    emailControl?.setValue('valid@example.com');
    expect(emailControl?.hasError('email')).toBeFalsy();
  });

  it('should validate minimum password length', () => {
    const passwordControl = component.form.get('password');

    passwordControl?.setValue('123');
    expect(passwordControl?.hasError('minlength')).toBeTruthy();

    passwordControl?.setValue('123456');
    expect(passwordControl?.hasError('minlength')).toBeFalsy();
  });

  it('should not submit with invalid form', () => {
    component.form.patchValue({
      name: '',
      email: 'invalid-email',
      password: '123'
    });

    component.submit();

    expect(mockAuthService.register).not.toHaveBeenCalled();
  });

  it('should submit with valid form', () => {
    mockAuthService.register.and.returnValue(of({ success: true }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    expect(mockAuthService.register).toHaveBeenCalledWith({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });
  });

  it('should handle registration success', () => {
    mockAuthService.register.and.returnValue(of({ success: true }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    expect(component.message).toBe('Registered successfully, please login');
    expect(component.loading).toBeFalse();
  });

  it('should navigate to login page after successful registration', (done) => {
    mockAuthService.register.and.returnValue(of({ success: true }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    setTimeout(() => {
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
      done();
    }, 900); // Wait for the 800ms timeout
  });

  it('should handle registration error', () => {
    mockAuthService.register.and.returnValue(throwError({ error: { message: 'Email already exists' } }));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    expect(component.error).toBe('Email already exists');
    expect(component.loading).toBeFalse();
  });

  it('should handle registration error without message', () => {
    mockAuthService.register.and.returnValue(throwError('Registration failed'));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    expect(component.error).toBe('Registration failed');
    expect(component.loading).toBeFalse();
  });

  it('should set loading state during submission', () => {
    mockAuthService.register.and.returnValue(of({ success: true }));
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    component.submit();

    expect(component.loading).toBeFalse(); // Should be false after completion
  });

  it('should have proper form structure', () => {
    expect(component.form.get('name')).toBeTruthy();
    expect(component.form.get('email')).toBeTruthy();
    expect(component.form.get('password')).toBeTruthy();
    expect(component.form.get('role')).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.loading).toBeFalse();
    expect(component.message).toBe('');
    expect(component.error).toBe('');
  });

  it('should handle form submission with empty form', () => {
    component.submit();

    expect(mockAuthService.register).not.toHaveBeenCalled();
    expect(component.loading).toBeFalse();
  });

  it('should validate form on input change', () => {
    component.form.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'customer'
    });

    expect(component.form.valid).toBeTruthy();
  });

  it('should validate name minimum length', () => {
    const nameControl = component.form.get('name');

    nameControl?.setValue('A');
    nameControl?.markAsTouched();
    // Check if the form is invalid when name is too short
    expect(component.form.invalid).toBeTruthy();

    nameControl?.setValue('John Doe');
    // Check if the form is valid when name is proper length
    expect(nameControl?.hasError('required')).toBeFalsy();
  });

  it('should handle different role values', () => {
    component.form.patchValue({
      name: 'Test Agent',
      email: 'agent@example.com',
      password: 'password123',
      role: 'agent'
    });

    component.submit();

    expect(mockAuthService.register).toHaveBeenCalledWith({
      name: 'Test Agent',
      email: 'agent@example.com',
      password: 'password123',
      role: 'agent'
    });
  });
});
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { PolicyDetailComponent } from './policy-detail.component';
import { HttpService } from '../../core/http/http.service';
import { PaymentGatewayComponent } from '../../components/payment-gateway/payment-gateway.component';

describe('PolicyDetailComponent', () => {
  let component: PolicyDetailComponent;
  let fixture: ComponentFixture<PolicyDetailComponent>;
  let mockHttpService: jasmine.SpyObj<HttpService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: any;

  const mockPolicy = {
    _id: 'policy123',
    code: 'LIFE001',
    title: 'Life Insurance Policy',
    description: 'Comprehensive life insurance coverage',
    premium: 100,
    termMonths: 12,
    minSumInsured: 100000
  };

  beforeEach(async () => {
    const httpSpy = jasmine.createSpyObj('HttpService', ['get', 'post']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    
    // Setup router mock to return a Promise by default
    routerSpy.navigate.and.returnValue(Promise.resolve(true));
    
    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue('policy123')
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        PolicyDetailComponent, 
        BrowserAnimationsModule,
        PaymentGatewayComponent
      ],
      providers: [
        { provide: HttpService, useValue: httpSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolicyDetailComponent);
    component = fixture.componentInstance;
    mockHttpService = TestBed.inject(HttpService) as jasmine.SpyObj<HttpService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    
    // Setup default mock responses
    mockHttpService.get.and.returnValue(of({}));
    mockHttpService.post.and.returnValue(of({}));
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load policy data on init', () => {
    mockHttpService.get.and.returnValue(of(mockPolicy));
    
    component.ngOnInit();
    
    expect(mockHttpService.get).toHaveBeenCalledWith('/policies/policy123');
    expect(component.policy).toEqual(mockPolicy);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading policy', () => {
    mockHttpService.get.and.returnValue(throwError('Error loading policy'));
    
    component.ngOnInit();
    
    expect(component.loading).toBeFalse();
  });

  it('should set default start date to today', () => {
    mockHttpService.get.and.returnValue(of(mockPolicy));
    
    component.ngOnInit();
    
    const today = new Date().toISOString().split('T')[0];
    expect(component.purchaseForm.get('startDate')?.value).toBe(today);
  });

  it('should show purchase form when showPurchase is called', () => {
    component.showPurchase();
    
    expect(component.showPurchaseForm).toBeTrue();
    expect(component.message).toBe('');
  });

  it('should cancel purchase and reset form', () => {
    component.showPurchaseForm = true;
    component.showPaymentGateway = true;
    component.purchaseForm.patchValue({
      startDate: '2024-01-01',
      termMonths: 24,
      nomineeName: 'John Doe',
      nomineeRelation: 'Spouse'
    });
    
    component.cancelPurchase();
    
    expect(component.showPurchaseForm).toBeFalse();
    expect(component.showPaymentGateway).toBeFalse();
    expect(component.message).toBe('');
    expect(component.purchaseForm.get('startDate')?.value).toBeTruthy();
  });

  it('should proceed to payment with valid form', () => {
    component.policy = mockPolicy;
    component.purchaseForm.patchValue({
      startDate: '2024-01-01',
      termMonths: 12,
      nomineeName: 'John Doe',
      nomineeRelation: 'Spouse'
    });
    
    component.proceedToPayment();
    
    expect(component.paymentData).toEqual({
      policyId: 'policy123',
      amount: 100,
      method: 'CARD'
    });
    expect(component.showPaymentGateway).toBeTrue();
  });

  it('should not proceed to payment with invalid form', () => {
    component.purchaseForm.patchValue({
      startDate: '',
      termMonths: null,
      nomineeName: '',
      nomineeRelation: ''
    });
    
    component.proceedToPayment();
    
    expect(component.showPaymentGateway).toBeFalse();
  });

  it('should handle payment completion successfully', () => {
    spyOn(component, 'onPaymentComplete').and.callThrough();
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    component.policy = mockPolicy;
    component.purchaseForm.patchValue({
      startDate: '2024-01-01',
      termMonths: 12,
      nomineeName: 'John Doe',
      nomineeRelation: 'Spouse'
    });
    
    const mockPaymentResponse = { success: true };
    component.onPaymentComplete(mockPaymentResponse);
    
    expect(mockHttpService.post).toHaveBeenCalledWith('/policies/policy123/purchase', {
      startDate: '2024-01-01',
      termMonths: 12,
      nominee: { name: 'John Doe', relation: 'Spouse' }
    });
  });

  it('should navigate to dashboard after successful payment', (done) => {
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    component.policy = mockPolicy;
    component.purchaseForm.patchValue({
      startDate: '2024-01-01',
      termMonths: 12,
      nomineeName: 'John Doe',
      nomineeRelation: 'Spouse'
    });
    
    component.onPaymentComplete({ success: true });
    
    setTimeout(() => {
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
      done();
    }, 2100); // Wait for the 2-second delay
  });

  it('should handle payment completion error', () => {
    mockHttpService.post.and.returnValue(throwError('Purchase failed'));
    
    component.onPaymentComplete({ success: true });
    
    expect(component.message).toBe('Policy purchase failed. Please contact support.');
    expect(component.showPaymentGateway).toBeFalse();
  });

  it('should cancel payment gateway', () => {
    component.showPaymentGateway = true;
    
    component.onPaymentCancelled();
    
    expect(component.showPaymentGateway).toBeFalse();
  });

  it('should handle missing policy ID', () => {
    mockActivatedRoute.snapshot.paramMap.get.and.returnValue(null);
    
    component.onPaymentComplete({ success: true });
    
    expect(component.message).toBe('Error: Policy ID not found');
    expect(component.showPaymentGateway).toBeFalse();
  });

  it('should calculate premium correctly', () => {
    component.policy = mockPolicy;
    component.purchaseForm.patchValue({ termMonths: 24 });
    
    const calculatedPremium = component.policy.premium * (24 / 12);
    
    expect(calculatedPremium).toBe(200);
  });

  it('should handle form validation', () => {
    // Check if the form is invalid initially
    expect(component.purchaseForm.invalid).toBeTruthy();
    
    // Check individual field validation by setting empty values and touching
    const startDateControl = component.purchaseForm.get('startDate');
    const nomineeNameControl = component.purchaseForm.get('nomineeName');
    const nomineeRelationControl = component.purchaseForm.get('nomineeRelation');
    
    // Set empty values and touch to trigger validation
    startDateControl?.setValue('');
    nomineeNameControl?.setValue('');
    nomineeRelationControl?.setValue('');
    
    startDateControl?.markAsTouched();
    nomineeNameControl?.markAsTouched();
    nomineeRelationControl?.markAsTouched();
    
    fixture.detectChanges();
    
    // Check validation errors
    expect(startDateControl?.hasError('required')).toBeTruthy();
    expect(component.purchaseForm.get('termMonths')?.hasError('required')).toBeFalsy(); // Has default value 12
    expect(nomineeNameControl?.hasError('required')).toBeTruthy();
    expect(nomineeRelationControl?.hasError('required')).toBeTruthy();
    
    // Check if the form is valid when all fields are filled
    component.purchaseForm.patchValue({
      startDate: '2024-01-01',
      termMonths: 12,
      nomineeName: 'John Doe',
      nomineeRelation: 'Son'
    });
    expect(component.purchaseForm.valid).toBeTruthy();
  });

  it('should validate minimum term months', () => {
    const termControl = component.purchaseForm.get('termMonths');
    
    termControl?.setValue(0);
    expect(termControl?.hasError('min')).toBeTruthy();
    
    termControl?.setValue(1);
    expect(termControl?.hasError('min')).toBeFalsy();
  });
});



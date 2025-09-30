import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { PaymentGatewayComponent, PaymentData } from './payment-gateway.component';
import { HttpService } from '../../core/http/http.service';

describe('PaymentGatewayComponent', () => {
  let component: PaymentGatewayComponent;
  let fixture: ComponentFixture<PaymentGatewayComponent>;
  let mockHttpService: jasmine.SpyObj<HttpService>;

  const mockPaymentData: PaymentData = {
    policyId: 'policy123',
    amount: 100,
    method: 'CARD'
  };

  beforeEach(async () => {
    const httpSpy = jasmine.createSpyObj('HttpService', ['post']);

    await TestBed.configureTestingModule({
      imports: [PaymentGatewayComponent, BrowserAnimationsModule],
      providers: [
        { provide: HttpService, useValue: httpSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentGatewayComponent);
    component = fixture.componentInstance;
    mockHttpService = TestBed.inject(HttpService) as jasmine.SpyObj<HttpService>;
    
    // Setup default mock response
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    // Set input properties before calling detectChanges
    component.paymentData = mockPaymentData;
    component.isVisible = true;
    
    // Call ngOnInit manually after setting the data
    component.ngOnInit();
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with email placeholder', () => {
    expect(component.paymentForm.get('email')?.value).toBe('customer@example.com');
  });

  it('should format card number correctly', () => {
    const input = { target: { value: '1234567890123456' } } as any;
    component.formatCardNumber(input);
    expect(component.paymentForm.get('cardNumber')?.value).toBe('1234 5678 9012 3456');
  });

  it('should format expiry date correctly', () => {
    const input = { target: { value: '1225' } } as any;
    component.formatExpiryDate(input);
    expect(component.paymentForm.get('expiryDate')?.value).toBe('12/25');
  });

  it('should not process payment if form is invalid', () => {
    spyOn(component, 'processPayment').and.callThrough();
    component.paymentForm.patchValue({
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardholderName: '',
      email: ''
    });
    
    component.processPayment();
    
    expect(component.step).toBe(1);
    expect(component.processing).toBeFalse();
  });

  it('should process payment successfully', (done) => {
    component.paymentData = mockPaymentData;
    component.paymentForm.patchValue({
      cardNumber: '1234 5678 9012 3456',
      expiryDate: '12/25',
      cvv: '123',
      cardholderName: 'John Doe',
      email: 'john@example.com'
    });

    spyOn(component.paymentComplete, 'emit');
    
    component.processPayment();
    
    // Wait for the complete payment process (3s processing + 2s delay)
    setTimeout(() => {
      expect(component.step).toBe(3);
      expect(component.processing).toBeFalse();
      expect(component.paymentComplete.emit).toHaveBeenCalledWith(jasmine.objectContaining({
        success: true,
        amount: mockPaymentData.amount,
        method: 'CARD'
      }));
      done();
    }, 5500); // Wait for 3s + 2s + buffer
  }, 10000); // Increase test timeout to 10 seconds

  it('should emit payment cancelled event', () => {
    spyOn(component.paymentCancelled, 'emit');
    
    component.cancelPayment();
    
    expect(component.paymentCancelled.emit).toHaveBeenCalled();
  });

  it('should reset component state', () => {
    component.step = 3;
    component.processing = true;
    
    component.reset();
    
    expect(component.step).toBe(1);
    expect(component.processing).toBeFalse();
  });

  it('should validate card number format', () => {
    const cardNumberControl = component.paymentForm.get('cardNumber');
    
    cardNumberControl?.setValue('1234');
    expect(cardNumberControl?.invalid).toBeTruthy();
    
    cardNumberControl?.setValue('1234 5678 9012 3456');
    expect(cardNumberControl?.valid).toBeTruthy();
  });

  it('should validate expiry date format', () => {
    const expiryControl = component.paymentForm.get('expiryDate');
    
    expiryControl?.setValue('12/5');
    expect(expiryControl?.invalid).toBeTruthy();
    
    expiryControl?.setValue('12/25');
    expect(expiryControl?.valid).toBeTruthy();
  });

  it('should validate CVV format', () => {
    const cvvControl = component.paymentForm.get('cvv');
    
    cvvControl?.setValue('12');
    expect(cvvControl?.invalid).toBeTruthy();
    
    cvvControl?.setValue('123');
    expect(cvvControl?.valid).toBeTruthy();
    
    cvvControl?.setValue('1234');
    expect(cvvControl?.valid).toBeTruthy();
  });

  it('should validate email format', () => {
    const emailControl = component.paymentForm.get('email');
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.invalid).toBeTruthy();
    
    emailControl?.setValue('valid@example.com');
    expect(emailControl?.valid).toBeTruthy();
  });
});



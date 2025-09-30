import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { HttpService } from '../../core/http/http.service';

export interface PaymentData {
  policyId?: string;
  userPolicyId?: string;
  amount: number;
  method: string;
  reference?: string;
}

@Component({
  selector: 'app-payment-gateway',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './payment-gateway.component.html',
  styleUrls: ['./payment-gateway.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ])
    ]),
    trigger('slideInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('progressFill', [
      transition(':enter', [
        style({ width: '0%' }),
        animate('3s ease-in-out', style({ width: '100%' }))
      ])
    ])
  ]
})
export class PaymentGatewayComponent {
  @Input() paymentData!: PaymentData;
  @Input() isVisible = false;
  @Output() paymentComplete = new EventEmitter<any>();
  @Output() paymentCancelled = new EventEmitter<void>();

  private readonly http = inject(HttpService);
  private readonly fb = inject(FormBuilder);

  processing = false;
  step = 1; // 1: payment details, 2: processing, 3: success/error

  paymentForm = this.fb.group({
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/)]],
    expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    cardholderName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit() {
    if (this.paymentData) {
      this.paymentForm.patchValue({
        email: 'customer@example.com', // In real app, get from user profile
      });
    }
  }

  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    this.paymentForm.patchValue({ cardNumber: formattedValue });
  }

  formatExpiryDate(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    this.paymentForm.patchValue({ expiryDate: value });
  }

  processPayment() {
    if (this.paymentForm.invalid) return;

    this.step = 2;
    this.processing = true;

    // Simulate payment processing with animation
    setTimeout(() => {
      // Simulate successful payment - the actual payment recording will be done by the policy purchase
      this.step = 3;
      this.processing = false;
      setTimeout(() => {
        this.paymentComplete.emit({
          success: true,
          amount: this.paymentData.amount,
          method: 'CARD',
          reference: 'PAY-' + Math.random().toString(36).slice(2, 8).toUpperCase()
        });
      }, 2000);
    }, 3000); // 3-second processing animation
  }

  cancelPayment() {
    this.paymentCancelled.emit();
  }

  reset() {
    this.step = 1;
    this.processing = false;
    this.paymentForm.reset();
  }
}

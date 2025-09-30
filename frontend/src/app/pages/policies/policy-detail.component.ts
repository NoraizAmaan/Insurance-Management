import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { HttpService } from '../../core/http/http.service';
import { PaymentGatewayComponent, PaymentData } from '../../components/payment-gateway/payment-gateway.component';

@Component({
  selector: 'app-policy-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, PaymentGatewayComponent],
  templateUrl: './policy-detail.component.html',
  styleUrls: ['./policy-detail.component.scss'],
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)', height: '0px' }),
        animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)', height: '*' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)', height: '0px' }))
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class PolicyDetailComponent {
  private readonly http = inject(HttpService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  policy: any;
  loading = true;
  showPurchaseForm = false;
  showPaymentGateway = false;
  purchasing = false;
  message = '';
  paymentData: PaymentData | null = null;

  purchaseForm = this.fb.group({
    startDate: ['', Validators.required],
    termMonths: [12, [Validators.required, Validators.min(1)]],
    nomineeName: ['', Validators.required],
    nomineeRelation: ['', Validators.required],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading = false;
      return;
    }
    
    this.http.get(`/policies/${id}`).subscribe({
      next: (data) => {
        this.policy = data;
        this.loading = false;
        // Set default start date to today
        const today = new Date().toISOString().split('T')[0];
        this.purchaseForm.patchValue({ 
          startDate: today,
          termMonths: this.policy?.termMonths || 12
        });
      },
      error: (error) => {
        console.error('Error loading policy:', error);
        this.loading = false;
      },
    });
  }

  showPurchase() {
    console.log('showPurchase called, current state:', {
      showPurchaseForm: this.showPurchaseForm,
      policy: !!this.policy,
      loading: this.loading
    });
    this.showPurchaseForm = true;
    this.message = ''; // Clear any previous messages
  }

  cancelPurchase() {
    this.showPurchaseForm = false;
    this.showPaymentGateway = false;
    this.message = '';
    this.purchaseForm.reset();
    const today = new Date().toISOString().split('T')[0];
    this.purchaseForm.patchValue({ 
      startDate: today,
      termMonths: this.policy?.termMonths || 12
    });
  }

  proceedToPayment() {
    if (this.purchaseForm.invalid) return;
    
    const { startDate, termMonths, nomineeName, nomineeRelation } = this.purchaseForm.value;
    const premium = this.policy.premium * ((termMonths || 12) / 12);
    
    this.paymentData = {
      policyId: this.route.snapshot.paramMap.get('id')!,
      amount: premium,
      method: 'CARD'
    };
    
    this.showPaymentGateway = true;
  }

  onPaymentComplete(response: any) {
    console.log('Payment completed, response:', response);
    
    // Complete the policy purchase
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.message = 'Error: Policy ID not found';
      this.showPaymentGateway = false;
      return;
    }
    
    const { startDate, termMonths, nomineeName, nomineeRelation } = this.purchaseForm.value;
    
    console.log('Attempting to purchase policy with data:', {
      startDate,
      termMonths: termMonths || 12,
      nominee: { name: nomineeName, relation: nomineeRelation },
    });
    
    this.http.post(`/policies/${id}/purchase`, {
      startDate,
      termMonths: termMonths || 12,
      nominee: { name: nomineeName, relation: nomineeRelation },
    }).subscribe({
      next: (result) => {
        console.log('Policy purchase successful:', result);
        this.message = 'Policy purchased successfully! Redirecting to dashboard...';
        this.showPaymentGateway = false;
        
        // Navigate to dashboard after a short delay
        setTimeout(() => {
          console.log('Navigating to dashboard...');
          console.log('Current route:', this.router.url);
          
          // Try to navigate to dashboard
          this.router.navigate(['/dashboard']).then(success => {
            console.log('Navigation result:', success);
            if (!success) {
              console.error('Failed to navigate to dashboard');
              this.message = 'Purchase successful but navigation failed. Please go to dashboard manually.';
              // Fallback: try window.location
              setTimeout(() => {
                window.location.href = '/dashboard';
              }, 1000);
            }
          }).catch(error => {
            console.error('Navigation error:', error);
            this.message = 'Purchase successful but navigation failed. Please go to dashboard manually.';
            // Fallback: try window.location
            setTimeout(() => {
              window.location.href = '/dashboard';
            }, 1000);
          });
        }, 2000);
      },
      error: (error) => {
        console.error('Policy purchase failed:', error);
        this.message = 'Policy purchase failed. Please contact support.';
        this.showPaymentGateway = false;
      }
    });
  }

  onPaymentCancelled() {
    this.showPaymentGateway = false;
  }
}




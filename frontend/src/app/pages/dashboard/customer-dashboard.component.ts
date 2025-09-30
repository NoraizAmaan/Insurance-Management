import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpService } from '../../core/http/http.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.scss'],
})
export class CustomerDashboardComponent {
  private readonly http = inject(HttpService);
  private readonly fb = inject(FormBuilder);

  policies: any[] = [];
  payments: any[] = [];
  claims: any[] = [];
  loading = true;

  claimForm = this.fb.group({
    policyId: ['', Validators.required],
    incidentDate: ['', Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
  });

  paymentForm = this.fb.group({
    policyId: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    method: ['SIMULATED', Validators.required],
    reference: ['REF-' + Math.random().toString(36).slice(2, 8).toUpperCase(), Validators.required],
  });

  message = '';

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.http.get<any[]>('/user/policies').subscribe({
      next: (p) => {
        this.policies = p;
        this.claimForm.controls.policyId.setValue(p[0]?._id || '');
        this.paymentForm.controls.policyId.setValue(p[0]?._id || '');
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.loading = false;
        this.policies = [];
      },
    });
    this.http.get<any[]>('/payments/user').subscribe({ 
      next: (pay) => (this.payments = pay),
      error: (error) => {
        console.error('Error loading payments:', error);
        this.payments = [];
      }
    });
    this.http.get<any[]>('/claims').subscribe({ 
      next: (c) => (this.claims = c),
      error: (error) => {
        console.error('Error loading claims:', error);
        this.claims = [];
      }
    });
  }

  submitClaim() {
    if (this.claimForm.invalid) return;
    const { policyId, incidentDate, description, amount } = this.claimForm.value as any;
    this.http
      .post('/claims', { policyId, incidentDate, description, amount })
      .subscribe({ 
        next: () => { this.message = 'Claim submitted'; this.refresh(); },
        error: (error) => {
          console.error('Error submitting claim:', error);
          // Handle error gracefully - don't throw
        }
      });
  }

  addPayment() {
    if (this.paymentForm.invalid) return;
    const body = this.paymentForm.value as any;
    this.http.post('/payments', body).subscribe({ 
      next: () => { this.message = 'Payment recorded'; this.refresh(); },
      error: (error) => {
        console.error('Error adding payment:', error);
        // Handle error gracefully - don't throw
      }
    });
  }

  scrollTo(targetId: string) {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}




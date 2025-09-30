import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpService } from '../../core/http/http.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent {
  private readonly http = inject(HttpService);
  private readonly fb = inject(FormBuilder);

  summary: any;
  logs: any[] = [];
  agents: any[] = [];
  policies: any[] = [];

  agentForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['Pass@1234', Validators.required],
  });

  policyForm = this.fb.group({
    code: ['', Validators.required],
    title: ['', Validators.required],
    description: ['', Validators.required],
    premium: [0, [Validators.required, Validators.min(0)]],
    termMonths: [12, [Validators.required, Validators.min(1)]],
    minSumInsured: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get('/admin/summary').subscribe({ 
      next: (s: any) => (this.summary = s),
      error: (error) => {
        console.error('Error loading summary:', error);
        this.summary = undefined;
      }
    });
    this.http.get('/admin/audit').subscribe({ 
      next: (l: any) => (this.logs = l),
      error: (error) => {
        console.error('Error loading audit logs:', error);
        this.logs = [];
      }
    });
    this.http.get('/agents').subscribe({ 
      next: (a: any) => (this.agents = a),
      error: (error) => {
        console.error('Error loading agents:', error);
        this.agents = [];
      }
    });
    this.http.get('/policies').subscribe({ 
      next: (p: any) => (this.policies = p),
      error: (error) => {
        console.error('Error loading policies:', error);
        this.policies = [];
      }
    });
  }

  createAgent() {
    if (this.agentForm.invalid) return;
    const { name, email, password } = this.agentForm.value as any;
    this.http.post('/agents', { name, email, password, role: 'agent' }).subscribe({ 
      next: () => this.load(),
      error: (error) => {
        console.error('Error creating agent:', error);
        // Handle error gracefully - don't throw
      }
    });
  }

  createPolicy() {
    if (this.policyForm.invalid) return;
    this.http.post('/policies', this.policyForm.value as any).subscribe({ 
      next: () => this.load(),
      error: (error) => {
        console.error('Error creating policy:', error);
        // Handle error gracefully - don't throw
      }
    });
  }
}




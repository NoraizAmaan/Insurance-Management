import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpService } from '../../core/http/http.service';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './agent-dashboard.component.html',
  styleUrls: ['./agent-dashboard.component.scss'],
})
export class AgentDashboardComponent {
  private readonly http = inject(HttpService);

  claims: any[] = [];
  message = '';

  ngOnInit() {
    this.loadClaims();
  }

  loadClaims() {
    this.http.get<any[]>('/claims').subscribe({ next: (c) => (this.claims = c) });
  }

  updateStatus(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED') {
    this.http.put(`/claims/${id}/status`, { status }).subscribe({
      next: () => {
        this.message = 'Status updated';
        this.loadClaims();
      },
    });
  }
}




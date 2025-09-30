import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { AdminDashboardComponent } from './admin-dashboard.component';
import { HttpService } from '../../core/http/http.service';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let mockHttpService: jasmine.SpyObj<HttpService>;

  const mockSummary = {
    users: 100,
    policiesSold: 50,
    claimsPending: 10,
    totalPayments: 50000
  };

  const mockPolicies = [
    {
      _id: 'policy1',
      code: 'LIFE001',
      title: 'Life Insurance',
      premium: 100,
      termMonths: 12
    }
  ];

  const mockAgents = [
    {
      _id: 'agent1',
      name: 'John Agent',
      email: 'john@agent.com',
      role: 'agent'
    }
  ];

  const mockLogs = [
    {
      _id: 'log1',
      action: 'create_policy',
      actorId: 'admin1',
      timestamp: '2024-01-01T00:00:00Z'
    }
  ];

  beforeEach(async () => {
    const httpSpy = jasmine.createSpyObj('HttpService', ['get', 'post']);

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        { provide: HttpService, useValue: httpSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    mockHttpService = TestBed.inject(HttpService) as jasmine.SpyObj<HttpService>;
    
    // Setup default mock responses
    mockHttpService.get.and.returnValues(
      of(mockSummary),      // /admin/summary
      of(mockLogs),         // /admin/audit  
      of(mockAgents),       // /agents
      of(mockPolicies)      // /policies
    );
    mockHttpService.post.and.returnValue(of({}));
    
    // Reset any previous calls
    mockHttpService.get.calls.reset();
    mockHttpService.post.calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load dashboard data on init', () => {
    component.ngOnInit();
    
    expect(mockHttpService.get).toHaveBeenCalledWith('/admin/summary');
    expect(mockHttpService.get).toHaveBeenCalledWith('/admin/audit');
    expect(mockHttpService.get).toHaveBeenCalledWith('/agents');
    expect(mockHttpService.get).toHaveBeenCalledWith('/policies');
    expect(component.summary).toEqual(mockSummary);
    expect(component.agents).toEqual(mockAgents);
    expect(component.policies).toEqual(mockPolicies);
    expect(component.logs).toEqual(mockLogs);
  });

  it('should handle error when loading dashboard data', () => {
    spyOn(console, 'error');
    mockHttpService.get.and.returnValue(throwError(() => new Error('Error loading data')));
    
    component.ngOnInit();
    
    expect(console.error).toHaveBeenCalledWith('Error loading summary:', jasmine.any(Error));
    expect(console.error).toHaveBeenCalledWith('Error loading audit logs:', jasmine.any(Error));
    expect(console.error).toHaveBeenCalledWith('Error loading agents:', jasmine.any(Error));
    expect(console.error).toHaveBeenCalledWith('Error loading policies:', jasmine.any(Error));
    expect(component.summary).toBeUndefined();
    expect(component.policies).toEqual([]);
    expect(component.logs).toEqual([]);
    expect(component.agents).toEqual([]);
  });

  it('should create agent with valid form', () => {
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    component.agentForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });
    
    component.createAgent();
    
    expect(mockHttpService.post).toHaveBeenCalledWith('/agents', {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'agent'
    });
  });

  it('should not create agent with invalid form', () => {
    component.agentForm.patchValue({
      name: '',
      email: 'invalid-email',
      password: ''
    });
    
    component.createAgent();
    
    expect(mockHttpService.post).not.toHaveBeenCalled();
  });

  it('should create policy with valid form', () => {
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    component.policyForm.patchValue({
      code: 'LIFE001',
      title: 'Life Insurance',
      description: 'Comprehensive life coverage',
      premium: 100,
      termMonths: 12,
      minSumInsured: 100000
    });
    
    component.createPolicy();
    
    expect(mockHttpService.post).toHaveBeenCalledWith('/policies', {
      code: 'LIFE001',
      title: 'Life Insurance',
      description: 'Comprehensive life coverage',
      premium: 100,
      termMonths: 12,
      minSumInsured: 100000
    });
  });

  it('should not create policy with invalid form', () => {
    component.policyForm.patchValue({
      code: '',
      title: '',
      description: '',
      premium: -1,
      termMonths: 0,
      minSumInsured: -1
    });
    
    component.createPolicy();
    
    expect(mockHttpService.post).not.toHaveBeenCalled();
  });

  it('should validate agent form fields', () => {
    const agentForm = component.agentForm;
    
    expect(agentForm.get('name')?.hasError('required')).toBeTruthy();
    expect(agentForm.get('email')?.hasError('required')).toBeTruthy();
    expect(agentForm.get('password')?.hasError('required')).toBeFalsy(); // Has default value 'Pass@1234'
  });

  it('should validate email format in agent form', () => {
    const emailControl = component.agentForm.get('email');
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTruthy();
    
    emailControl?.setValue('valid@example.com');
    expect(emailControl?.hasError('email')).toBeFalsy();
  });

  it('should validate policy form fields', () => {
    const policyForm = component.policyForm;
    
    expect(policyForm.get('code')?.hasError('required')).toBeTruthy();
    expect(policyForm.get('title')?.hasError('required')).toBeTruthy();
    expect(policyForm.get('description')?.hasError('required')).toBeTruthy();
    expect(policyForm.get('premium')?.hasError('required')).toBeFalsy(); // Has default value 0
    expect(policyForm.get('termMonths')?.hasError('required')).toBeFalsy(); // Has default value 12
    expect(policyForm.get('minSumInsured')?.hasError('required')).toBeFalsy(); // Has default value 0
  });

  it('should validate minimum values in policy form', () => {
    const premiumControl = component.policyForm.get('premium');
    const termControl = component.policyForm.get('termMonths');
    const sumInsuredControl = component.policyForm.get('minSumInsured');
    
    premiumControl?.setValue(-1);
    expect(premiumControl?.hasError('min')).toBeTruthy();
    
    termControl?.setValue(0);
    expect(termControl?.hasError('min')).toBeTruthy();
    
    sumInsuredControl?.setValue(-1);
    expect(sumInsuredControl?.hasError('min')).toBeTruthy();
  });

  it('should handle agent creation error', () => {
    spyOn(console, 'error');
    mockHttpService.post.and.returnValue(throwError(() => new Error('Agent creation failed')));
    
    component.agentForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });
    
    component.createAgent();
    
    expect(mockHttpService.post).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('Error creating agent:', jasmine.any(Error));
  });

  it('should handle policy creation error', () => {
    spyOn(console, 'error');
    mockHttpService.post.and.returnValue(throwError(() => new Error('Policy creation failed')));
    
    component.policyForm.patchValue({
      code: 'LIFE001',
      title: 'Life Insurance',
      description: 'Comprehensive life coverage',
      premium: 100,
      termMonths: 12,
      minSumInsured: 100000
    });
    
    component.createPolicy();
    
    expect(mockHttpService.post).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('Error creating policy:', jasmine.any(Error));
  });

  it('should initialize with empty arrays', () => {
    expect(component.policies).toEqual([]);
    expect(component.logs).toEqual([]);
  });

  it('should display summary data when available', () => {
    component.summary = mockSummary;
    fixture.detectChanges();
    
    const kpiElements = fixture.nativeElement.querySelectorAll('.kpi');
    expect(kpiElements.length).toBe(4);
  });

  it('should display policies in table when available', () => {
    component.policies = mockPolicies;
    fixture.detectChanges();
    
    // Check if the component is properly initialized
    expect(component.policies.length).toBe(1);
    
    // Find all tables and get the first one (policies table)
    const tables = fixture.nativeElement.querySelectorAll('table');
    const policiesTable = tables[0];
    const tableRows = policiesTable?.querySelectorAll('tr') || [];
    expect(tableRows.length).toBe(2); // 1 header row + 1 data row
    
    // Check if the data is actually rendered
    const firstDataRow = tableRows[1];
    expect(firstDataRow.textContent).toContain('LIFE001');
    expect(firstDataRow.textContent).toContain('Life Insurance');
  });

  it('should display logs in table when available', () => {
    component.logs = mockLogs;
    fixture.detectChanges();
    
    // Check if the component is properly initialized
    expect(component.logs.length).toBe(1);
    
    // Find all tables and get the second one (logs table)
    const tables = fixture.nativeElement.querySelectorAll('table');
    const logsTable = tables[1];
    const tableRows = logsTable?.querySelectorAll('tr') || [];
    expect(tableRows.length).toBe(2); // 1 header row + 1 data row
    
    // Check if the data is actually rendered
    const firstDataRow = tableRows[1];
    expect(firstDataRow.textContent).toContain('create_policy');
    expect(firstDataRow.textContent).toContain('admin1');
  });

  it('should reload data after successful creation', () => {
    mockHttpService.post.and.returnValue(of({ success: true }));
    spyOn(component, 'load');
    
    component.agentForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });
    
    component.createAgent();
    
    expect(component.load).toHaveBeenCalled();
  });

  it('should refresh data after successful creation', () => {
    mockHttpService.post.and.returnValue(of({ success: true }));
    
    component.policyForm.patchValue({
      code: 'LIFE001',
      title: 'Life Insurance',
      description: 'Comprehensive life coverage',
      premium: 100,
      termMonths: 12,
      minSumInsured: 100000
    });
    
    component.createPolicy();
    
    // Should refresh policies data
    expect(mockHttpService.get).toHaveBeenCalledWith('/policies');
  });
});



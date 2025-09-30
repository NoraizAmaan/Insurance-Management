import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { HomeComponent } from './home.component';
import { HttpService } from '../../core/http/http.service';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockHttpService: jasmine.SpyObj<HttpService>;

  const mockPolicies = [
    {
      _id: 'policy1',
      code: 'LIFE001',
      title: 'Life Insurance',
      description: 'Comprehensive life coverage',
      premium: 100,
      termMonths: 12,
      minSumInsured: 100000
    },
    {
      _id: 'policy2',
      code: 'HEALTH001',
      title: 'Health Insurance',
      description: 'Health coverage plan',
      premium: 150,
      termMonths: 6,
      minSumInsured: 50000
    }
  ];

  beforeEach(async () => {
    const httpSpy = jasmine.createSpyObj('HttpService', ['get']);

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: HttpService, useValue: httpSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    mockHttpService = TestBed.inject(HttpService) as jasmine.SpyObj<HttpService>;
    
    // Setup default mock responses
    mockHttpService.get.and.returnValue(of({}));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load policies on init', () => {
    mockHttpService.get.and.returnValue(of(mockPolicies));
    
    component.ngOnInit();
    
    expect(mockHttpService.get).toHaveBeenCalledWith('/policies');
    expect(component.policies).toEqual(mockPolicies);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading policies', () => {
    mockHttpService.get.and.returnValue(throwError('Error loading policies'));
    
    component.ngOnInit();
    
    expect(component.loading).toBeFalse();
  });

  it('should start slideshow on init', () => {
    spyOn(component, 'startSlideshow');
    
    component.ngOnInit();
    
    expect(component.startSlideshow).toHaveBeenCalled();
  });

  it('should stop slideshow on destroy', () => {
    spyOn(component, 'stopSlideshow');
    
    component.ngOnDestroy();
    
    expect(component.stopSlideshow).toHaveBeenCalled();
  });

  it('should advance to next slide', () => {
    component.currentSlide = 0;
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' }
    ];
    
    component.nextSlide();
    
    expect(component.currentSlide).toBe(1);
  });

  it('should go to previous slide', () => {
    component.currentSlide = 1;
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' }
    ];
    
    component.previousSlide();
    
    expect(component.currentSlide).toBe(0);
  });

  it('should wrap to first slide when going next from last slide', () => {
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' }
    ];
    component.currentSlide = 1;
    
    component.nextSlide();
    
    expect(component.currentSlide).toBe(0);
  });

  it('should wrap to last slide when going previous from first slide', () => {
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' }
    ];
    component.currentSlide = 0;
    
    component.previousSlide();
    
    expect(component.currentSlide).toBe(1);
  });

  it('should go to specific slide', () => {
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' },
      { id: 3, title: 'Slide 3', subtitle: 'Subtitle 3', description: 'Description 3', image: 'image3.jpg', cta: 'CTA3', badge: 'Badge3', color: 'color3' }
    ];
    
    component.goToSlide(2);
    
    expect(component.currentSlide).toBe(2);
  });

  it('should select category and filter policies', () => {
    component.policies = mockPolicies;
    component.categories = [
      { key: 'life', title: 'Life Insurance', icon: 'life-icon', badge: 'Badge1' },
      { key: 'health', title: 'Health Insurance', icon: 'health-icon', badge: 'Badge2' }
    ];
    
    // Mock the getPolicyCategoryKey method
    spyOn(component as any, 'getPolicyCategoryKey').and.callFake((policy: any) => {
      if (policy.code === 'LIFE001') return 'life';
      if (policy.code === 'HEALTH001') return 'health';
      return null;
    });
    
    component.selectCategory('life');
    
    expect(component.selectedCategory).toBe('life');
    
    const filteredPolicies = component.getFilteredPolicies();
    expect(filteredPolicies.length).toBe(1);
    expect(filteredPolicies[0].code).toBe('LIFE001');
  });

  it('should show all policies when no category is selected', () => {
    component.policies = mockPolicies;
    component.selectedCategory = null;
    
    const filteredPolicies = component.getFilteredPolicies();
    
    expect(filteredPolicies).toEqual(mockPolicies);
  });

  it('should return empty array when no policies match category', () => {
    component.policies = mockPolicies;
    component.categories = [
      { key: 'auto', title: 'Auto Insurance', icon: 'auto-icon', badge: 'Badge1' }
    ];
    
    spyOn(component as any, 'getPolicyCategoryKey').and.returnValue(null);
    
    component.selectCategory('auto');
    
    const filteredPolicies = component.getFilteredPolicies();
    
    expect(filteredPolicies).toEqual([]);
  });

  it('should stop slideshow on hover', () => {
    spyOn(component, 'stopSlideshow');
    
    component.onSlideHover();
    
    expect(component.stopSlideshow).toHaveBeenCalled();
  });

  it('should restart slideshow when leaving hover', () => {
    spyOn(component, 'startSlideshow');
    
    component.onSlideLeave();
    
    expect(component.startSlideshow).toHaveBeenCalled();
  });

  it('should have default categories defined', () => {
    expect(component.categories).toBeDefined();
    expect(component.categories.length).toBeGreaterThan(0);
  });

  it('should have default slideshow data', () => {
    expect(component.slides).toBeDefined();
    expect(component.slides.length).toBeGreaterThan(0);
  });

  it('should initialize with default values', () => {
    expect(component.policies).toEqual([]);
    expect(component.loading).toBeTrue();
    expect(component.currentSlide).toBe(0);
    expect(component.selectedCategory).toBeNull();
  });

  it('should handle slideshow interval correctly', fakeAsync(() => {
    component.slides = [
      { id: 1, title: 'Slide 1', subtitle: 'Subtitle 1', description: 'Description 1', image: 'image1.jpg', cta: 'CTA1', badge: 'Badge1', color: 'color1' },
      { id: 2, title: 'Slide 2', subtitle: 'Subtitle 2', description: 'Description 2', image: 'image2.jpg', cta: 'CTA2', badge: 'Badge2', color: 'color2' }
    ];
    
    component.startSlideshow();
    
    tick(3000); // Advance time by slideshow interval
    expect(component.currentSlide).toBe(1);
    
    component.stopSlideshow();
  }));
});


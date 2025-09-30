import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpService } from '../../core/http/http.service';

type PolicyProduct = {
  _id: string;
  code: string;
  title: string;
  description: string;
  premium: number;
  termMonths: number;
  minSumInsured: number;
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpService);
  policies: PolicyProduct[] = [];
  loading = true;
  currentSlide = 0;
  private slideInterval: any;
  selectedCategory: string | null = null;

  // Slideshow data with insurance content
  slides = [
    {
      id: 1,
      title: 'Get Life Insurance in 2 Minutes',
      subtitle: 'Compare & Buy from 20+ insurers',
      description: 'Save up to 70% on your premium with our exclusive deals',
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      cta: 'Compare Now',
      badge: 'Lowest Price Guarantee',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      id: 2,
      title: 'Health Insurance Made Simple',
      subtitle: 'Cover your family with comprehensive health plans',
      description: 'Get cashless treatment at 10,000+ hospitals nationwide',
      image: 'https://plus.unsplash.com/premium_photo-1673953509975-576678fa6710?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aGVhbHRoJTIwaW5zdXJhbmNlfGVufDB8fDB8fHww',
      cta: 'View Plans',
      badge: '0% GST on Plans',
      color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      id: 3,
      title: 'Car Insurance at Best Price',
      subtitle: 'Comprehensive & Third Party Plans Available',
      description: 'Instant policy delivery with 24/7 claim support',
      image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      cta: 'Get Quote',
      badge: 'Upto 91% Discount',
      color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      id: 4,
      title: 'Investment Plans for Future',
      subtitle: 'Build wealth while securing your family',
      description: 'Tax-saving ULIPs with guaranteed returns and life cover',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      cta: 'Invest Now',
      badge: 'In-Built Life Cover',
      color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ];

  // Categories array with keys used for filtering
  categories = [
    { key: 'TERM', title: 'Term Life Insurance', icon: 'https://static.pbcdn.in/cdn/images/home-v1/term_life_insurance_home.svg', badge: 'Lowest Price Guarantee' },
    { key: 'HEALTH', title: 'Health Insurance', icon: 'https://www.svgrepo.com/show/461931/medical-insurance.svg', badge: '0% GST on Plans' },
    { key: 'INVEST', title: 'Investment Plans', icon: 'https://www.svgrepo.com/show/195318/investment.svg', badge: 'In-Built Life Cover' },
    { key: 'CAR', title: 'Car Insurance', icon: 'https://www.svgrepo.com/show/52659/car-insurance.svg', badge: 'Upto 91% Discount' },
    { key: 'TWO_WHEELER', title: '2 Wheeler Insurance', icon: 'https://www.svgrepo.com/show/476924/scooter.svg', badge: 'Upto 85% Discount' },
    { key: 'FAMILY_HEALTH', title: 'Family Health Insurance', icon: 'https://www.svgrepo.com/show/494054/family-planning-commission.svg', badge: 'Upto 25% Discount' },
    { key: 'TRAVEL', title: 'Travel Insurance', icon: 'https://www.svgrepo.com/show/417170/travel-holiday-vacation-28.svg' },
    { key: 'CHILD', title: 'Child Savings Plans', icon: 'https://www.svgrepo.com/show/351884/child.svg', badge: 'Premium Waiver' },
    { key: 'RETIRE', title: 'Retirement Plans', icon: 'https://www.svgrepo.com/show/326205/elderly.svg' },
    { key: 'HOME', title: 'Home Insurance', icon: 'https://www.svgrepo.com/show/330636/homeadvisor.svg', badge: 'Upto 25% Discount' }
  ];

  ngOnInit() {
    this.http.get<PolicyProduct[]>('/policies').subscribe({
      next: (data) => {
        this.policies = data;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });

    // Start slideshow auto-rotation
    this.startSlideshow();
  }

  ngOnDestroy() {
    this.stopSlideshow();
  }

  startSlideshow() {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 3000); // Change slide every 3 seconds
  }

  stopSlideshow() {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  previousSlide() {
    this.currentSlide = this.currentSlide === 0 ? this.slides.length - 1 : this.currentSlide - 1;
  }

  goToSlide(index: number) {
    this.currentSlide = index;
    this.stopSlideshow();
    this.startSlideshow(); // Restart auto-rotation
  }

  onSlideHover() {
    this.stopSlideshow();
  }

  onSlideLeave() {
    this.startSlideshow();
  }

  // --- Category filtering helpers ---
  selectCategory(key: string | null) {
    this.selectedCategory = key;
  }

  getFilteredPolicies(): PolicyProduct[] {
    if (!this.selectedCategory) return this.policies;
    return this.policies.filter((p) => this.getPolicyCategoryKey(p) === this.selectedCategory);
  }

  private getPolicyCategoryKey(policy: PolicyProduct): string | null {
    const code = (policy.code || '').toUpperCase();
    const title = (policy.title || '').toUpperCase();
    const text = `${code} ${title}`;
    const map: { key: string; patterns: RegExp[] }[] = [
      { key: 'HEALTH', patterns: [/HEALTH/, /MEDICAL/] },
      { key: 'FAMILY_HEALTH', patterns: [/FAMILY\s*HEALTH/, /FAMILY/ ] },
      { key: 'TERM', patterns: [/TERM/, /LIFE/] },
      { key: 'CAR', patterns: [/CAR/, /MOTOR/] },
      { key: 'TWO_WHEELER', patterns: [/2\s*WHEELER/, /TWO\s*WHEELER/, /BIKE/] },
      { key: 'HOME', patterns: [/HOME|HOUSE/] },
      { key: 'TRAVEL', patterns: [/TRAVEL|TRIP|OVERSEAS/] },
      { key: 'INVEST', patterns: [/INVEST|ULIP|SAVINGS|WEALTH/] },
      { key: 'CHILD', patterns: [/CHILD|KID|EDUCATION/] },
      { key: 'RETIRE', patterns: [/RETIRE|PENSION/] },
    ];
    for (const entry of map) {
      if (entry.patterns.some((rx) => rx.test(text))) return entry.key;
    }
    return null;
  }
}


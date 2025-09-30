import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set current year correctly', () => {
    const currentYear = new Date().getFullYear();
    expect(component.currentYear).toBe(currentYear);
  });

  it('should have footer sections defined', () => {
    expect(component.footerSections).toBeDefined();
    expect(component.footerSections.length).toBeGreaterThan(0);
  });

  it('should have social links defined', () => {
    expect(component.socialLinks).toBeDefined();
    expect(component.socialLinks.length).toBeGreaterThan(0);
  });

  it('should contain insurance products section', () => {
    const insuranceSection = component.footerSections.find(
      section => section.title === 'Insurance Products'
    );
    expect(insuranceSection).toBeDefined();
    expect(insuranceSection?.links).toBeDefined();
    expect(insuranceSection?.links.length).toBeGreaterThan(0);
  });

  it('should contain customer service section', () => {
    const customerServiceSection = component.footerSections.find(
      section => section.title === 'Customer Service'
    );
    expect(customerServiceSection).toBeDefined();
    expect(customerServiceSection?.links).toBeDefined();
    expect(customerServiceSection?.links.length).toBeGreaterThan(0);
  });

  it('should contain company section', () => {
    const companySection = component.footerSections.find(
      section => section.title === 'Company'
    );
    expect(companySection).toBeDefined();
    expect(companySection?.links).toBeDefined();
    expect(companySection?.links.length).toBeGreaterThan(0);
  });

  it('should have all required social media links', () => {
    const expectedSocials = ['Facebook', 'Twitter', 'LinkedIn', 'Instagram'];
    const actualSocials = component.socialLinks.map(social => social.name);
    
    expectedSocials.forEach(social => {
      expect(actualSocials).toContain(social);
    });
  });

  it('should render footer sections', () => {
    const sectionElements = fixture.nativeElement.querySelectorAll('.footer-section');
    expect(sectionElements.length).toBe(component.footerSections.length);
  });

  it('should render social links', () => {
    const socialElements = fixture.nativeElement.querySelectorAll('.social-link');
    expect(socialElements.length).toBe(component.socialLinks.length);
  });

  it('should display current year in copyright', () => {
    const copyrightElement = fixture.nativeElement.querySelector('.copyright p');
    expect(copyrightElement.textContent).toContain(component.currentYear.toString());
  });

  it('should render brand information', () => {
    const brandName = fixture.nativeElement.querySelector('.brand-name');
    expect(brandName).toBeTruthy();
    expect(brandName.textContent).toContain('SecureGuard Insurance');
  });

  it('should render contact information', () => {
    const contactItems = fixture.nativeElement.querySelectorAll('.contact-item');
    expect(contactItems.length).toBeGreaterThan(0);
  });

  it('should have proper link structure', () => {
    const footerLinks = fixture.nativeElement.querySelectorAll('.footer-link');
    expect(footerLinks.length).toBeGreaterThan(0);
    
    footerLinks.forEach((link: any) => {
      expect(link.getAttribute('href')).toBeTruthy();
    });
  });

  it('should have proper social link structure', () => {
    const socialLinks = fixture.nativeElement.querySelectorAll('.social-link');
    expect(socialLinks.length).toBeGreaterThan(0);
    
    socialLinks.forEach((link: any) => {
      expect(link.getAttribute('href')).toBeTruthy();
      expect(link.getAttribute('title')).toBeTruthy();
    });
  });

  it('should render legal links', () => {
    const legalLinks = fixture.nativeElement.querySelectorAll('.legal-link');
    expect(legalLinks.length).toBeGreaterThan(0);
  });

  it('should have proper SVG icons', () => {
    const svgElements = fixture.nativeElement.querySelectorAll('svg');
    expect(svgElements.length).toBeGreaterThan(0);
  });

  it('should be responsive', () => {
    const footer = fixture.nativeElement.querySelector('.footer');
    expect(footer).toBeTruthy();
    
    // Test that the component doesn't break when resized
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();
    
    expect(footer).toBeTruthy();
  });

  it('should have accessibility attributes', () => {
    const socialLinks = fixture.nativeElement.querySelectorAll('.social-link');
    
    socialLinks.forEach((link: any) => {
      expect(link.getAttribute('title')).toBeTruthy();
    });
  });

  it('should display company description', () => {
    const description = fixture.nativeElement.querySelector('.brand-description');
    expect(description).toBeTruthy();
    expect(description.textContent).toBeTruthy();
  });

  it('should have proper footer structure', () => {
    const footer = fixture.nativeElement.querySelector('.footer');
    const footerContainer = fixture.nativeElement.querySelector('.footer-container');
    const footerContent = fixture.nativeElement.querySelector('.footer-content');
    const footerBottom = fixture.nativeElement.querySelector('.footer-bottom');
    
    expect(footer).toBeTruthy();
    expect(footerContainer).toBeTruthy();
    expect(footerContent).toBeTruthy();
    expect(footerBottom).toBeTruthy();
  });
});


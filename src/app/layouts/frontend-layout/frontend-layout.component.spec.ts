import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FrontendLayoutComponent } from './frontend-layout.component';

describe('FrontendLayoutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrontendLayoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(FrontendLayoutComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the storefront header, outlet, and footer', () => {
    const fixture = TestBed.createComponent(FrontendLayoutComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('app-header-front')).toBeTruthy();
    expect(element.querySelector('router-outlet')).toBeTruthy();
    expect(element.querySelector('app-footer-front')).toBeTruthy();
  });
});

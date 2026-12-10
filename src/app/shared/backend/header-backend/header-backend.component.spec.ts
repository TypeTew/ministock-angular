import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HeaderBackendComponent } from './header-backend.component';

describe('HeaderBackendComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderBackendComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create and render brand title', () => {
    const fixture = TestBed.createComponent(HeaderBackendComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.navbar-brand').textContent).toContain('MiniStock');
  });

  it('should toggle mobile navbar collapse', () => {
    const fixture = TestBed.createComponent(HeaderBackendComponent);
    fixture.detectChanges();

    const toggler: HTMLButtonElement = fixture.nativeElement.querySelector('.navbar-toggler');
    const collapse: HTMLElement = fixture.nativeElement.querySelector('#navbarResponsive');

    expect(collapse.classList.contains('show')).toBe(false);

    toggler.click();
    fixture.detectChanges();
    expect(collapse.classList.contains('show')).toBe(true);
  });

  it('should keep messages and alerts menus mutually exclusive', () => {
    const fixture = TestBed.createComponent(HeaderBackendComponent);
    fixture.detectChanges();

    const messagesBtn: HTMLButtonElement = fixture.nativeElement.querySelector('#messagesDropdown');
    const alertsBtn: HTMLButtonElement = fixture.nativeElement.querySelector('#alertsDropdown');

    messagesBtn.click();
    fixture.detectChanges();
    expect(messagesBtn.getAttribute('aria-expanded')).toBe('true');
    expect(alertsBtn.getAttribute('aria-expanded')).toBe('false');

    alertsBtn.click();
    fixture.detectChanges();
    expect(alertsBtn.getAttribute('aria-expanded')).toBe('true');
    expect(messagesBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('should navigate to /login when logout is clicked', () => {
    const fixture = TestBed.createComponent(HeaderBackendComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const buttons = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'));
    const logoutBtn = buttons.find((btn) => btn.textContent?.includes('Logout'));
    logoutBtn?.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});

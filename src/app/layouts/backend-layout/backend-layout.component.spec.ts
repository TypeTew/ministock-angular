import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BackendLayoutComponent } from './backend-layout.component';

describe('BackendLayoutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackendLayoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BackendLayoutComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render header, sidebar, routed outlet, and footer', () => {
    const fixture = TestBed.createComponent(BackendLayoutComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('app-header-backend')).toBeTruthy();
    expect(element.querySelector('app-sidebar')).toBeTruthy();
    expect(element.querySelector('.content-wrapper router-outlet')).toBeTruthy();
    expect(element.querySelector('app-footer-backend')).toBeTruthy();
  });

  it('should toggle the sidebar', () => {
    const fixture = TestBed.createComponent(BackendLayoutComponent);
    fixture.detectChanges();

    const toggler: HTMLElement = fixture.nativeElement.querySelector('#sidenavToggler');
    toggler.click();
    fixture.detectChanges();

    const shell: HTMLElement = fixture.nativeElement.querySelector('.backend-shell');
    expect(shell.classList.contains('sidenav-toggled')).toBe(true);
  });

  it('should open and close the messages menu', () => {
    const fixture = TestBed.createComponent(BackendLayoutComponent);
    fixture.detectChanges();

    const trigger: HTMLElement = fixture.nativeElement.querySelector('#messagesDropdown');
    trigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.dropdown-menu.show').length).toBe(1);

    trigger.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.dropdown-menu.show').length).toBe(0);
  });

  it('should close the messages menu from its close button', () => {
    const fixture = TestBed.createComponent(BackendLayoutComponent);
    fixture.detectChanges();

    const trigger: HTMLElement = fixture.nativeElement.querySelector('#messagesDropdown');
    trigger.click();
    fixture.detectChanges();

    const close: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Close messages"]',
    );
    close.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.dropdown-menu.show').length).toBe(0);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});

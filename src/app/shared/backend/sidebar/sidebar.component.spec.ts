import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create and render navigation links for all backend pages', () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();

    const links = Array.from<HTMLAnchorElement>(
      fixture.nativeElement.querySelectorAll('.navbar-sidenav > .nav-item > a.nav-link'),
    ).map((link) => link.getAttribute('href'));

    expect(links).toEqual([
      '/backend',
      '/backend/stock',
      '/backend/report',
      '/backend/users',
      '/backend/setting',
    ]);
  });

  it('should expand and collapse the Components submenu', () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();

    const toggleBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button.nav-link-collapse',
    );
    const submenu: HTMLElement = fixture.nativeElement.querySelector('.sidenav-second-level');

    expect(submenu.classList.contains('show')).toBe(false);

    toggleBtn.click();
    fixture.detectChanges();
    expect(submenu.classList.contains('show')).toBe(true);

    toggleBtn.click();
    fixture.detectChanges();
    expect(submenu.classList.contains('show')).toBe(false);
  });

  it('should emit sidenavToggle when #sidenavToggler is clicked', () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    const spy = vi.fn();
    fixture.componentInstance.sidenavToggle.subscribe(spy);
    fixture.detectChanges();

    const toggler: HTMLButtonElement = fixture.nativeElement.querySelector('#sidenavToggler');
    toggler.click();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LoginRegisterComponent } from './login-register.component';

describe('LoginRegisterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginRegisterComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LoginRegisterComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the binding debug values', () => {
    const fixture = TestBed.createComponent(LoginRegisterComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('One Binding');
    expect(text).toContain('Hello Angular');
    expect(text).toContain('08343434');
    expect(text).toContain('Two Binding');
    expect(text).toContain('"email": ""');
  });

  it('should switch between login and register tabs', () => {
    const fixture = TestBed.createComponent(LoginRegisterComponent);
    fixture.detectChanges();

    const tabs: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.nav-tabs .nav-link');
    tabs[1].click();
    fixture.detectChanges();

    const panes: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.tab-pane');
    expect(panes[1].classList.contains('active')).toBe(true);
    expect(panes[0].classList.contains('active')).toBe(false);
  });

  it('should navigate to the backend on valid credentials', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(LoginRegisterComponent);
    const component = fixture.componentInstance as unknown as {
      userData: { email: string; password: string };
      submitLogin(): void;
    };
    component.userData = { email: 'admin@email.com', password: '1234' };
    component.submitLogin();

    expect(navigate).toHaveBeenCalledWith(['backend']);
  });
});

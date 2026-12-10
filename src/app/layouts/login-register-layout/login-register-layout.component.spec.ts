import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginRegisterLayoutComponent } from './login-register-layout.component';

describe('LoginRegisterLayoutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginRegisterLayoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LoginRegisterLayoutComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

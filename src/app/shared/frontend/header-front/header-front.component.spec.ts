import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderFrontComponent } from './header-front.component';

describe('HeaderFrontComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderFrontComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HeaderFrontComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should toggle the mobile menu', () => {
    const fixture = TestBed.createComponent(HeaderFrontComponent);
    fixture.detectChanges();

    const toggler: HTMLElement = fixture.nativeElement.querySelector('.navbar-toggler');
    toggler.click();
    fixture.detectChanges();

    const collapse: HTMLElement = fixture.nativeElement.querySelector('.navbar-collapse');
    expect(collapse.classList.contains('show')).toBe(true);
  });
});

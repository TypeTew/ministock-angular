import { TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [HomeComponent] }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    expect(fixture.componentInstance).toBeTruthy();
    fixture.destroy();
  });

  it('should advance the carousel automatically', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const firstActive: HTMLElement = fixture.nativeElement.querySelector(
      '.home-carousel-item.active',
    );

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    const active: HTMLElement = fixture.nativeElement.querySelector('.home-carousel-item.active');
    expect(active).not.toBe(firstActive);

    fixture.destroy();
  });

  it('should navigate to a slide when its indicator is clicked', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const indicators: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll(
      '.home-carousel-indicators button',
    );
    indicators[2].click();
    fixture.detectChanges();

    const items: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.home-carousel-item');
    expect(items[2].classList.contains('active')).toBe(true);

    fixture.destroy();
  });
});

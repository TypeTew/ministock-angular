import { Component, OnDestroy, OnInit, signal } from '@angular/core';

interface Slide {
  src: string;
  alt: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, OnDestroy {
  protected readonly slides: Slide[] = [
    { src: 'assets/food1.jpg', alt: 'First slide' },
    { src: 'assets/food2.png', alt: 'Second slide' },
    { src: 'assets/food3.jpg', alt: 'Third slide' },
  ];

  protected readonly activeSlide = signal(0);

  private timerId?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.timerId = setInterval(() => this.next(), 3000);
  }

  ngOnDestroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  protected next(): void {
    this.activeSlide.update((index) => (index + 1) % this.slides.length);
  }

  protected prev(): void {
    this.activeSlide.update((index) => (index - 1 + this.slides.length) % this.slides.length);
  }

  protected goTo(index: number): void {
    this.activeSlide.set(index);
  }
}

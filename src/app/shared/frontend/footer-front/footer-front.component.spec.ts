import { TestBed } from '@angular/core/testing';
import { FooterFrontComponent } from './footer-front.component';

describe('FooterFrontComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FooterFrontComponent] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(FooterFrontComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { FooterBackendComponent } from './footer-backend.component';

describe('FooterBackendComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FooterBackendComponent] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(FooterBackendComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

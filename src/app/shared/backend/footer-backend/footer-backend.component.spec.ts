import { TestBed } from '@angular/core/testing';
import { FooterBackendComponent } from './footer-backend.component';

describe('FooterBackendComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterBackendComponent],
    }).compileComponents();
  });

  it('should create and render sticky footer copyright', () => {
    const fixture = TestBed.createComponent(FooterBackendComponent);
    fixture.detectChanges();

    const footer: HTMLElement = fixture.nativeElement.querySelector('footer.sticky-footer');
    expect(footer).toBeTruthy();
    expect(footer.textContent).toContain('MiniStock');
  });
});

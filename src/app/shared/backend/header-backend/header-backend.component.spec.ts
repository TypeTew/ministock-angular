import { TestBed } from '@angular/core/testing';
import { HeaderBackendComponent } from './header-backend.component';

describe('HeaderBackendComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HeaderBackendComponent] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HeaderBackendComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { StockComponent } from './stock.component';

describe('StockComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StockComponent] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(StockComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

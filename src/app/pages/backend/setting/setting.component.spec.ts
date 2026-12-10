import { TestBed } from '@angular/core/testing';
import { SettingComponent } from './setting.component';

describe('SettingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SettingComponent] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SettingComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

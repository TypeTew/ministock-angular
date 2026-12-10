import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SettingComponent } from './setting.component';

describe('SettingComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create and render default store configuration', async () => {
    const fixture = TestBed.createComponent(SettingComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('System Settings');
    const storeInput: HTMLInputElement = element.querySelector('#settingStoreName')!;
    expect(storeInput.value).toBe('MiniStock Warehouse');
  });

  it('should display confirmation alert when settings are saved and reset values', () => {
    const fixture = TestBed.createComponent(SettingComponent);
    fixture.detectChanges();

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const statusAlert: HTMLElement = fixture.nativeElement.querySelector('[role="status"]');
    expect(statusAlert).toBeTruthy();
    expect(statusAlert.textContent).toContain('System settings have been saved.');

    const resetBtn: HTMLButtonElement = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((btn) => btn.textContent?.includes('Reset Defaults'))!;
    resetBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain(
      'Settings restored to default values.',
    );
  });
});

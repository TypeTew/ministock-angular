import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UsersComponent } from './users.component';

describe('UsersComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create and render initial user accounts', () => {
    const fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('User Management');
    expect(element.querySelectorAll('tbody tr').length).toBe(4);
    expect(element.textContent).toContain('Samit Koyom');
  });

  it('should filter users by Admin role', () => {
    const fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();

    const buttons = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('[aria-label="Filter by role"] button'),
    );
    const adminBtn = buttons.find((btn) => btn.textContent?.trim() === 'Admin');
    adminBtn?.click();
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Samit Koyom');
  });

  it('should toggle user active status and remove a user', () => {
    const fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();

    const toggleBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Toggle status for Samit Koyom"]',
    );
    expect(toggleBtn.textContent?.trim()).toBe('Deactivate');

    toggleBtn.click();
    fixture.detectChanges();
    expect(toggleBtn.textContent?.trim()).toBe('Activate');

    const removeBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Remove Kittisak Chaiyo"]',
    );
    removeBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
  });
});

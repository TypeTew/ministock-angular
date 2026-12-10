import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header-backend',
  imports: [RouterLink],
  templateUrl: './header-backend.component.html',
  styleUrl: './header-backend.component.scss',
})
export class HeaderBackendComponent {
  private readonly router = inject(Router);

  protected readonly navbarCollapsed = signal(false);
  protected readonly messagesOpen = signal(false);
  protected readonly alertsOpen = signal(false);

  protected toggleNavbar(): void {
    this.navbarCollapsed.update((open) => !open);
  }

  protected toggleMessages(): void {
    this.messagesOpen.update((open) => !open);
    this.alertsOpen.set(false);
  }

  protected toggleAlerts(): void {
    this.alertsOpen.update((open) => !open);
    this.messagesOpen.set(false);
  }

  protected closeMessages(): void {
    this.messagesOpen.set(false);
  }

  protected closeAlerts(): void {
    this.alertsOpen.set(false);
  }

  protected logout(): void {
    void this.router.navigate(['/login']);
  }
}

import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-backend-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './backend-layout.component.html',
  styleUrl: './backend-layout.component.scss',
})
export class BackendLayoutComponent {
  protected readonly navbarCollapsed = signal(false);
  protected readonly sidenavToggled = signal(false);
  protected readonly messagesOpen = signal(false);
  protected readonly alertsOpen = signal(false);
  protected readonly componentsOpen = signal(false);
  protected readonly examplePagesOpen = signal(false);

  protected toggleNavbar(): void {
    this.navbarCollapsed.update((open) => !open);
  }

  protected toggleSidenav(): void {
    this.sidenavToggled.update((open) => !open);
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

  protected toggleComponents(): void {
    this.componentsOpen.update((open) => !open);
  }

  protected toggleExamplePages(): void {
    this.examplePagesOpen.update((open) => !open);
  }
}

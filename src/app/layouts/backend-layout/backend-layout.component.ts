import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterBackendComponent } from '../../shared/backend/footer-backend/footer-backend.component';
import { HeaderBackendComponent } from '../../shared/backend/header-backend/header-backend.component';
import { SidebarComponent } from '../../shared/backend/sidebar/sidebar.component';

@Component({
  selector: 'app-backend-layout',
  imports: [RouterOutlet, HeaderBackendComponent, SidebarComponent, FooterBackendComponent],
  templateUrl: './backend-layout.component.html',
  styleUrl: './backend-layout.component.scss',
})
export class BackendLayoutComponent {
  protected readonly sidenavToggled = signal(false);

  protected toggleSidenav(): void {
    this.sidenavToggled.update((open) => !open);
  }
}

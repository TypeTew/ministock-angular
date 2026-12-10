import { Component, input, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly sidenavToggled = input(false);
  readonly sidenavToggle = output<void>();

  protected readonly componentsOpen = signal(false);

  protected toggleComponents(): void {
    this.componentsOpen.update((open) => !open);
  }

  protected onToggleSidenav(): void {
    this.sidenavToggle.emit();
  }
}

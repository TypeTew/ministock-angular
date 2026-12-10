import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header-front',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header-front.component.html',
  styleUrl: './header-front.component.scss',
})
export class HeaderFrontComponent {
  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}

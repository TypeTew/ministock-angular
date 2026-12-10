import { Component } from '@angular/core';

@Component({
  selector: 'app-footer-backend',
  templateUrl: './footer-backend.component.html',
  styleUrl: './footer-backend.component.scss',
})
export class FooterBackendComponent {
  protected readonly currentYear = new Date().getFullYear();
}

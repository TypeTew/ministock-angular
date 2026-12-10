import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterFrontComponent } from '../../shared/frontend/footer-front/footer-front.component';
import { HeaderFrontComponent } from '../../shared/frontend/header-front/header-front.component';

@Component({
  selector: 'app-frontend-layout',
  imports: [RouterOutlet, HeaderFrontComponent, FooterFrontComponent],
  templateUrl: './frontend-layout.component.html',
  styleUrl: './frontend-layout.component.scss',
})
export class FrontendLayoutComponent {}

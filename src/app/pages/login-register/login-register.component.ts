import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-login-register',
  imports: [FormsModule, RouterLink, JsonPipe],
  templateUrl: './login-register.component.html',
  styleUrl: './login-register.component.scss',
})
export class LoginRegisterComponent {
  private readonly router = inject(Router);

  protected readonly activeTab = signal<AuthTab>('login');
  protected readonly message = 'Hello Angular';
  protected readonly profile = {
    name: 'xxx',
    tel: '08343434',
    gender: 'Male',
  };

  protected userData: { email: string; password: string } = {
    email: '',
    password: '',
  };

  protected setTab(tab: AuthTab): void {
    this.activeTab.set(tab);
  }

  protected submitLogin(): void {
    if (this.userData.email.trim() === 'admin@email.com' && this.userData.password === '1234') {
      this.router.navigate(['backend']);
      return;
    }

    alert('Login Fail');
  }
}

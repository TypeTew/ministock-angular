import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-setting',
  imports: [RouterLink, FormsModule],
  templateUrl: './setting.component.html',
  styleUrl: './setting.component.scss',
})
export class SettingComponent {
  protected readonly storeName = signal('MiniStock Warehouse');
  protected readonly contactEmail = signal('support@ministock.local');
  protected readonly contactPhone = signal('+66-2-000-1234');
  protected readonly currency = signal<'THB' | 'USD'>('THB');

  protected readonly lowStockThreshold = signal(10);
  protected readonly skuPrefix = signal('MS-');
  protected readonly showOutOfStock = signal(true);
  protected readonly emailAlerts = signal(true);

  protected readonly savedMessage = signal('');

  protected saveSettings(): void {
    this.savedMessage.set('System settings have been saved.');
  }

  protected resetDefaults(): void {
    this.storeName.set('MiniStock Warehouse');
    this.contactEmail.set('support@ministock.local');
    this.contactPhone.set('+66-2-000-1234');
    this.currency.set('THB');
    this.lowStockThreshold.set(10);
    this.skuPrefix.set('MS-');
    this.showOutOfStock.set(true);
    this.emailAlerts.set(true);
    this.savedMessage.set('Settings restored to default values.');
  }
}

import { Routes } from '@angular/router';
import { BackendLayoutComponent } from './layouts/backend-layout/backend-layout.component';
import { FrontendLayoutComponent } from './layouts/frontend-layout/frontend-layout.component';
import { LoginRegisterLayoutComponent } from './layouts/login-register-layout/login-register-layout.component';
import { DashboardComponent } from './pages/backend/dashboard/dashboard.component';
import { ProductDetailComponent } from './pages/backend/product-detail/product-detail.component';
import { ReportComponent } from './pages/backend/report/report.component';
import { SettingComponent } from './pages/backend/setting/setting.component';
import { StockComponent } from './pages/backend/stock/stock.component';
import { UsersComponent } from './pages/backend/users/users.component';
import { AboutComponent } from './pages/frontend/about/about.component';
import { ContactComponent } from './pages/frontend/contact/contact.component';
import { HomeComponent } from './pages/frontend/home/home.component';
import { LoginRegisterComponent } from './pages/login-register/login-register.component';

export const routes: Routes = [
  {
    path: '',
    component: FrontendLayoutComponent,
    children: [
      { path: '', component: HomeComponent, pathMatch: 'full' },
      { path: 'about', component: AboutComponent },
      { path: 'contact', component: ContactComponent },
    ],
  },
  {
    path: 'backend',
    component: BackendLayoutComponent,
    children: [
      { path: '', component: DashboardComponent },
      { path: 'product/:id', component: ProductDetailComponent },
      { path: 'stock', component: StockComponent },
      { path: 'report', component: ReportComponent },
      { path: 'users', component: UsersComponent },
      { path: 'setting', component: SettingComponent },
    ],
  },
  {
    path: 'login',
    component: LoginRegisterLayoutComponent,
    children: [{ path: '', component: LoginRegisterComponent }],
  },
  { path: '**', redirectTo: '' },
];

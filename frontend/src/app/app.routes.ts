import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { LoginComponent } from './login.component';
import { ClientesComponent } from './clientes.component';
import { VehiculosComponent } from './vehiculos.component';
import { RentasComponent } from './rentas.component';
import { ReportesComponent } from './reportes.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'clientes', component: ClientesComponent, canActivate: [authGuard] },
  { path: 'vehiculos', component: VehiculosComponent, canActivate: [authGuard] },
  { path: 'rentas', component: RentasComponent, canActivate: [authGuard] },
  { path: 'reportes', component: ReportesComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];

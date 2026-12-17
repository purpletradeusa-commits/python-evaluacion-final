import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
    <nav class="nav" *ngIf="auth.estaLogueado()">
      <strong>Sistema Renta de Vehiculos</strong>
      <a routerLink="/clientes">Clientes</a>
      <a routerLink="/vehiculos">Vehiculos</a>
      <a routerLink="/rentas">Rentas</a>
      <a routerLink="/reportes">Reportes</a>
      <span class="usuario">Usuario: {{ auth.username }}</span>
      <button type="button" (click)="salir()">Cerrar sesion</button>
    </nav>

    <main class="container">
      <router-outlet />
    </main>
  `
})
export class App {
  constructor(public auth: AuthService, private router: Router) {}

  salir(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

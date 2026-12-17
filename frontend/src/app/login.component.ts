import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card" style="max-width: 400px; margin: 40px auto;">
      <h2>Iniciar sesion</h2>

      <form (ngSubmit)="entrar()" class="form-grid" style="grid-template-columns: 1fr;">
        <label>
          Usuario
          <input [(ngModel)]="username" name="username" required />
        </label>

        <label>
          Contrasena
          <input type="password" [(ngModel)]="password" name="password" required />
        </label>

        <button type="submit">Entrar</button>
      </form>

      <p *ngIf="error" class="error">{{ error }}</p>
    </div>
  `
})
export class LoginComponent {
  username = 'admin01';
  password = 'Empleado123';
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  entrar(): void {
    this.error = '';
    this.auth.login({ username: this.username, password: this.password }).subscribe({
      next: () => this.router.navigate(['/clientes']),
      error: err => {
        this.error = err?.error?.mensaje || 'Usuario o contrasena incorrectos';
      }
    });
  }
}

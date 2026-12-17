import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';
import { Cliente, ClienteRequest } from './models';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Clientes</h2>

    <p *ngIf="error" class="error">{{ error }}</p>

    <form (ngSubmit)="guardar()" class="form-grid">
      <label>
        Nombre completo
        <input [(ngModel)]="form.nombreCompleto" name="nombreCompleto" required />
      </label>

      <label>
        Direccion
        <input [(ngModel)]="form.direccion" name="direccion" required />
      </label>

      <label>
        Fecha de nacimiento
        <input type="date" [(ngModel)]="form.fechaNacimiento" name="fechaNacimiento" required />
      </label>

      <label>
        Telefono
        <input [(ngModel)]="form.telefono" name="telefono" required />
      </label>

      <div>
        <button type="submit">Registrar cliente</button>
      </div>
    </form>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Direccion</th>
          <th>Nacimiento</th>
          <th>Telefono</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let c of clientes">
          <td>{{ c.id }}</td>
          <td>{{ c.nombreCompleto }}</td>
          <td>{{ c.direccion }}</td>
          <td>{{ c.fechaNacimiento }}</td>
          <td>{{ c.telefono }}</td>
        </tr>
      </tbody>
    </table>
  `
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  error = '';

  form: ClienteRequest = {
    nombreCompleto: '',
    direccion: '',
    fechaNacimiento: '1990-01-01',
    telefono: ''
  };

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error = '';
    this.api.getClientes().subscribe({
      next: data => { this.clientes = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar los clientes')
    });
  }

  guardar(): void {
    this.error = '';
    this.api.crearCliente(this.form).subscribe({
      next: () => {
        this.form = {
          nombreCompleto: '',
          direccion: '',
          fechaNacimiento: '1990-01-01',
          telefono: ''
        };
        this.cargar();
      },
      error: err => (this.error = err?.error?.mensaje || 'No se pudo registrar el cliente')
    });
  }
}


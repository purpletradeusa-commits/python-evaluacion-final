import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from './api.service';
import { Renta, Vehiculo } from './models';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Reportes</h2>

    <p *ngIf="error" class="error">{{ error }}</p>

    <button (click)="cargar()">Actualizar reportes</button>

    <h3>Rentas realizadas ({{ rentas.length }})</h3>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Cliente</th>
          <th>Vehiculo</th>
          <th>Inicio</th>
          <th>Fin</th>
          <th>Devolucion</th>
          <th>Total</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let r of rentas">
          <td>{{ r.id }}</td>
          <td>{{ r.cliente }}</td>
          <td>{{ r.vehiculo }}</td>
          <td>{{ r.fechaInicio }}</td>
          <td>{{ r.fechaFin }}</td>
          <td>{{ r.fechaDevolucion || '-' }}</td>
          <td>{{ r.total }}</td>
          <td>{{ r.estado }}</td>
        </tr>
      </tbody>
    </table>

    <h3>Rentas activas ({{ activas.length }})</h3>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Cliente</th>
          <th>Vehiculo</th>
          <th>Inicio</th>
          <th>Fin</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let r of activas">
          <td>{{ r.id }}</td>
          <td>{{ r.cliente }}</td>
          <td>{{ r.vehiculo }}</td>
          <td>{{ r.fechaInicio }}</td>
          <td>{{ r.fechaFin }}</td>
          <td>{{ r.total }}</td>
        </tr>
      </tbody>
    </table>

    <h3>Vehiculos disponibles ({{ disponibles.length }})</h3>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Categoria</th>
          <th>Marca</th>
          <th>Modelo</th>
          <th>Placas</th>
          <th>Tarifa diaria</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let v of disponibles">
          <td>{{ v.id }}</td>
          <td>{{ v.categoria }}</td>
          <td>{{ v.marca }}</td>
          <td>{{ v.modelo }}</td>
          <td>{{ v.placas }}</td>
          <td>{{ v.tarifaDiaria }}</td>
          <td>{{ v.estado }}</td>
        </tr>
      </tbody>
    </table>
  `
})
export class ReportesComponent implements OnInit {
  rentas: Renta[] = [];
  activas: Renta[] = [];
  disponibles: Vehiculo[] = [];
  error = '';

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error = '';

    this.api.getRentas().subscribe({
      next: data => { this.rentas = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar las rentas')
    });

    this.api.getRentasActivas().subscribe({
      next: data => { this.activas = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar las rentas activas')
    });

    this.api.getVehiculosDisponibles().subscribe({
      next: data => { this.disponibles = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar los vehiculos disponibles')
    });
  }
}


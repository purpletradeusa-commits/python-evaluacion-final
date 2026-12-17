import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';
import { Vehiculo, VehiculoRequest } from './models';

@Component({
  selector: 'app-vehiculos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Vehiculos</h2>

    <p *ngIf="error" class="error">{{ error }}</p>

    <form (ngSubmit)="guardar()" class="form-grid">
      <label>
        Categoria
        <select [(ngModel)]="form.categoriaId" name="categoriaId" required>
          <option [ngValue]="1">Economico</option>
          <option [ngValue]="2">Sedan</option>
          <option [ngValue]="3">SUV</option>
        </select>
      </label>

      <label>
        Marca
        <input [(ngModel)]="form.marca" name="marca" required />
      </label>

      <label>
        Modelo
        <input [(ngModel)]="form.modelo" name="modelo" required />
      </label>

      <label>
        Anio
        <input type="number" [(ngModel)]="form.anio" name="anio" required />
      </label>

      <label>
        Placas
        <input [(ngModel)]="form.placas" name="placas" required />
      </label>

      <label>
        Tarifa diaria
        <input type="number" [(ngModel)]="form.tarifaDiaria" name="tarifaDiaria" required />
      </label>

      <div>
        <button type="submit">Registrar vehiculo</button>
      </div>
    </form>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Categoria</th>
          <th>Marca</th>
          <th>Modelo</th>
          <th>Anio</th>
          <th>Placas</th>
          <th>Tarifa diaria</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let v of vehiculos">
          <td>{{ v.id }}</td>
          <td>{{ v.categoria }}</td>
          <td>{{ v.marca }}</td>
          <td>{{ v.modelo }}</td>
          <td>{{ v.anio }}</td>
          <td>{{ v.placas }}</td>
          <td>{{ v.tarifaDiaria }}</td>
          <td>{{ v.estado }}</td>
        </tr>
      </tbody>
    </table>
  `
})
export class VehiculosComponent implements OnInit {
  vehiculos: Vehiculo[] = [];
  error = '';

  form: VehiculoRequest = {
    categoriaId: 1,
    marca: '',
    modelo: '',
    anio: 2024,
    placas: '',
    tarifaDiaria: 500
  };

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error = '';
    this.api.getVehiculos().subscribe({
      next: data => { this.vehiculos = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar los vehiculos')
    });
  }

  guardar(): void {
    this.error = '';
    this.api.crearVehiculo(this.form).subscribe({
      next: () => {
        this.form = {
          categoriaId: 1,
          marca: '',
          modelo: '',
          anio: 2024,
          placas: '',
          tarifaDiaria: 500
        };
        this.cargar();
      },
      error: err => (this.error = err?.error?.mensaje || 'No se pudo registrar el vehiculo')
    });
  }
}


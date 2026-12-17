import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';
import { Cliente, Renta, RentaRequest, Vehiculo } from './models';

@Component({
  selector: 'app-rentas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Rentas y devoluciones</h2>

    <p *ngIf="error" class="error">{{ error }}</p>

    <h3>Registrar nueva renta</h3>

    <form (ngSubmit)="crearRenta()" class="form-grid">
      <label>
        Cliente
        <select [(ngModel)]="nuevaRenta.clienteId" name="clienteId" required>
          <option [ngValue]="0" disabled>Seleccione un cliente</option>
          <option *ngFor="let c of clientes" [ngValue]="c.id">
            {{ c.nombreCompleto }}
          </option>
        </select>
      </label>

      <label>
        Vehiculo disponible
        <select [(ngModel)]="nuevaRenta.vehiculoId" name="vehiculoId" required>
          <option [ngValue]="0" disabled>Seleccione un vehiculo</option>
          <option *ngFor="let v of disponibles" [ngValue]="v.id">
            {{ v.placas }} - {{ v.marca }} {{ v.modelo }} ({{ v.tarifaDiaria }}/dia)
          </option>
        </select>
      </label>

      <label>
        Fecha inicio
        <input type="date" [(ngModel)]="nuevaRenta.fechaInicio" name="fechaInicio" required />
      </label>

      <label>
        Fecha fin
        <input type="date" [(ngModel)]="nuevaRenta.fechaFin" name="fechaFin" required />
      </label>

      <div>
        <button type="submit" [disabled]="disponibles.length === 0">
          Registrar renta
        </button>
      </div>
    </form>

    <p *ngIf="disponibles.length === 0">
      No hay vehiculos disponibles en este momento.
    </p>

    <h3>Listado de rentas</h3>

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
          <th>Estado renta</th>
          <th>Estado vehiculo</th>
          <th>Accion</th>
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
          <td>{{ r.estadoVehiculo }}</td>
          <td>
            <button *ngIf="r.estado === 'ACTIVE'" (click)="abrirDevolucion(r.id)">
              Devolver
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div *ngIf="rentaIdDevolucion !== null" class="card">
      <h3>Registrar devolucion de la renta #{{ rentaIdDevolucion }}</h3>

      <label>
        Fecha de devolucion
        <input
          type="date"
          [(ngModel)]="fechaDevolucion"
          [ngModelOptions]="{ standalone: true }"
        />
      </label>

      <label>
        Estado en que queda el vehiculo
        <select
          [(ngModel)]="estadoVehiculoDevolucion"
          [ngModelOptions]="{ standalone: true }"
        >
          <option value="AVAILABLE">AVAILABLE (disponible)</option>
          <option value="MAINTENANCE">MAINTENANCE (taller / fallas)</option>
        </select>
      </label>

      <div>
        <button (click)="confirmarDevolucion()">Confirmar devolucion</button>
        <button (click)="cancelarDevolucion()">Cancelar</button>
      </div>
    </div>
  `
})
export class RentasComponent implements OnInit {
  clientes: Cliente[] = [];
  disponibles: Vehiculo[] = [];
  rentas: Renta[] = [];
  error = '';

  nuevaRenta: RentaRequest = this.crearRentaVacia();

  rentaIdDevolucion: number | null = null;
  fechaDevolucion: string = this.fechaHoy();
  estadoVehiculoDevolucion = 'AVAILABLE';

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarTodo();
  }

  fechaHoy(): string {
    return new Date().toISOString().slice(0, 10);
  }

  crearRentaVacia(): RentaRequest {
    const hoy = new Date();
    const fin = new Date();
    fin.setDate(fin.getDate() + 2);

    return {
      clienteId: 0,
      vehiculoId: 0,
      fechaInicio: hoy.toISOString().slice(0, 10),
      fechaFin: fin.toISOString().slice(0, 10)
    };
  }

  cargarTodo(): void {
    this.error = '';

    this.api.getClientes().subscribe({
      next: data => {
        this.clientes = data; this.cdr.detectChanges();
        if (this.nuevaRenta.clienteId === 0 && data.length > 0) {
          this.nuevaRenta.clienteId = data[0].id ?? 0;
        }
      },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar los clientes')
    });

    this.api.getVehiculosDisponibles().subscribe({
      next: data => {
        this.disponibles = data; this.cdr.detectChanges();
        if (this.nuevaRenta.vehiculoId === 0 && data.length > 0) {
          this.nuevaRenta.vehiculoId = data[0].id ?? 0;
        }
      },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar los vehiculos disponibles')
    });

    this.api.getRentas().subscribe({
      next: data => { this.rentas = data; this.cdr.detectChanges(); this.cdr.detectChanges(); },
      error: err => (this.error = err?.error?.mensaje || 'No se pudieron cargar las rentas')
    });
  }

  crearRenta(): void {
    this.error = '';

    if (this.nuevaRenta.clienteId === 0 || this.nuevaRenta.vehiculoId === 0) {
      this.error = 'Debes seleccionar un cliente y un vehiculo disponible';
      return;
    }

    this.api.crearRenta(this.nuevaRenta).subscribe({
      next: () => {
        this.nuevaRenta = this.crearRentaVacia();
        this.cargarTodo();
      },
      error: err => (this.error = err?.error?.mensaje || 'No se pudo registrar la renta')
    });
  }

  abrirDevolucion(idRenta: number): void {
    this.rentaIdDevolucion = idRenta;
    this.fechaDevolucion = this.fechaHoy();
    this.estadoVehiculoDevolucion = 'AVAILABLE';
  }

  cancelarDevolucion(): void {
    this.rentaIdDevolucion = null;
  }

  confirmarDevolucion(): void {
    if (this.rentaIdDevolucion === null) {
      return;
    }

    this.error = '';

    this.api
      .registrarDevolucion(this.rentaIdDevolucion, {
        fechaDevolucion: this.fechaDevolucion,
        estadoVehiculo: this.estadoVehiculoDevolucion
      })
      .subscribe({
        next: () => {
          this.rentaIdDevolucion = null;
          this.cargarTodo();
        },
        error: err => (this.error = err?.error?.mensaje || 'No se pudo registrar la devolucion')
      });
  }
}



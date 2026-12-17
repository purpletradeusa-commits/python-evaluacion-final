import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Cliente,
  ClienteRequest,
  DevolucionRequest,
  Renta,
  RentaRequest,
  Vehiculo,
  VehiculoRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8081/api';

  constructor(private http: HttpClient) {}

  // Clientes
  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.baseUrl}/clientes`);
  }

  crearCliente(cliente: ClienteRequest): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.baseUrl}/clientes`, cliente);
  }

  // Vehiculos
  getVehiculos(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(`${this.baseUrl}/vehiculos`);
  }

  getVehiculosDisponibles(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(`${this.baseUrl}/vehiculos/disponibles`);
  }

  crearVehiculo(vehiculo: VehiculoRequest): Observable<Vehiculo> {
    return this.http.post<Vehiculo>(`${this.baseUrl}/vehiculos`, vehiculo);
  }

  // Rentas
  getRentas(): Observable<Renta[]> {
    return this.http.get<Renta[]>(`${this.baseUrl}/rentas`);
  }

  getRentasActivas(): Observable<Renta[]> {
    return this.http.get<Renta[]>(`${this.baseUrl}/rentas/activas`);
  }

  crearRenta(renta: RentaRequest): Observable<Renta> {
    return this.http.post<Renta>(`${this.baseUrl}/rentas`, renta);
  }

  registrarDevolucion(id: number, datos: DevolucionRequest): Observable<Renta> {
    return this.http.put<Renta>(`${this.baseUrl}/rentas/${id}/devolucion`, datos);
  }
}

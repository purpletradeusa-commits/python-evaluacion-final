export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  empleadoId: number;
}

export interface Cliente {
  id?: number;
  nombreCompleto: string;
  direccion: string;
  fechaNacimiento: string;
  telefono: string;
}

export interface ClienteRequest {
  nombreCompleto: string;
  direccion: string;
  fechaNacimiento: string;
  telefono: string;
}

export interface Vehiculo {
  id?: number;
  categoriaId: number;
  categoria?: string;
  marca: string;
  modelo: string;
  anio: number;
  placas: string;
  tarifaDiaria: number;
  estado?: string;
}

export interface VehiculoRequest {
  categoriaId: number;
  marca: string;
  modelo: string;
  anio: number;
  placas: string;
  tarifaDiaria: number;
}

export interface Renta {
  id: number;
  clienteId: number;
  cliente: string;
  vehiculoId: number;
  vehiculo: string;
  estadoVehiculo: string;
  empleadoId: number;
  fechaInicio: string;
  fechaFin: string;
  fechaDevolucion?: string | null;
  tarifaAplicada: number;
  total: number;
  estado: string;
}

export interface RentaRequest {
  clienteId: number;
  vehiculoId: number;
  fechaInicio: string;
  fechaFin: string;
}

export interface DevolucionRequest {
  fechaDevolucion?: string;
  estadoVehiculo: string;
}

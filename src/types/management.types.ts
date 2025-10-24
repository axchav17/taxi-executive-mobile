export type ServiceStatus =
  | 'UNASSIGNED'
  | 'ASSIGNED'
  | 'CONFIRMED'
  | 'ON_ROUTE'
  | 'AT_DOOR'
  | 'WITH_CUSTOMER'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELED';

export type PaymentMethod = 'CASH' | 'CREDIT';

export type UserStatus = 'ACTIVE' | 'BLOCKED' | 'DELETED';

export type DriverStatus = 'AVALAIBLE' | 'BUSY' | 'OUT_OF_SERVICE';

export interface Client {
  id: number;
  prefix: string;
  phone: string;
  show_phone: boolean;
  email: string;
  status?: UserStatus;
  name: string;
  last_name: string;
  info: string;
  default_address: string;
  additional_info: string;
  created_at: string; // ISO Date
  updated_at: string; // ISO Date
}

export interface Driver {
  id: number;
  firebase_uid: string;
  legal_name: string;
  is_active: boolean;
  email: string;
  dni: string;
  car_brand: string;
  car_model: string;
  name: string;
  last_name: string;
  is_admin: boolean;
  status: DriverStatus;
  driver_license: string;
  plates: string;
  phone: string;
  user_status?: UserStatus;
  last_penalty_at?: string; // ISO Date
  last_scheduled_service_at?: string; // ISO Date
  created_at: string;
  updated_at: string;
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Service {
  id: number;
  driver_id?: number | null;
  client_id?: number | null;

  origin: Location;
  destination: Location;

  status: ServiceStatus;
  price?: number | null;
  fixed_price?: number | null;
  charged_amount?: number | null;
  invoiced_amount?: number | null;
  payment_method: PaymentMethod;
  paid: boolean;
  date: string; // ISO Date
  is_inmediate: boolean;
  is_van: boolean;
  is_airport: boolean;
  flight_number?: string | null;
  num_passengers?: number;
  num_luggage?: number;
  luggage_type?: 'CABIN' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null;
  time_to_origin?: string | null; // HH:mm:ss
  wait_time?: string | null;
  comments?: string | null;
  observations?: string | null;
  incidents?: string | null;
  created_at: string;
  updated_at: string;

  client?: Client | null;
  driver?: Driver | null;
}

export interface ClientAddress {
  address: string;
  lat: number;
  lng: number;
}

export interface Client {
  id: number;
  prefix: string;
  phone: string;
  show_phone: boolean;
  email: string;
  status: 'ACTIVE' | 'BLOCKED' | 'DELETED';
  name: string;
  last_name: string;
  info?: string;
  address: ClientAddress | null;            // ← objeto JSON
  secondary_address?: ClientAddress | null; // ← objeto JSON
  additional_info?: string;
  created_at: string;
  updated_at: string;
}

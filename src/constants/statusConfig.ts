import { ServiceStatus } from '@/types/management.types';

export const statusConfig: Record<
  ServiceStatus,
  { label: string; bg: string; color: string }
> = {
  UNASSIGNED: {
    label: 'Pendiente de asignar',
    bg: '#FFF2D5',
    color: '#FB7500',
  },
  PENDING: {
    label: 'Pendiente de asignar',
    bg: '#FFF2D5',
    color: '#FB7500',
  },
  ASSIGNED: {
    label: 'Asignado',
    bg: '#E9F8FF',
    color: '#009CE4',
  },
  CONFIRMED: {
    label: 'Confirmado',
    bg: '#E9F8FF',
    color: '#009CE4',
  },
  ON_ROUTE: {
    label: 'En camino',
    bg: '#E9F8FF',
    color: '#009CE4',
  },
  AT_DOOR: {
    label: 'En puerta',
    bg: '#E9F8FF',
    color: '#009CE4',
  },
  WITH_CUSTOMER: {
    label: 'Con el cliente',
    bg: '#E9F8FF',
    color: '#009CE4',
  },
  COMPLETED: {
    label: 'Completado',
    bg: '#E1F7E1',
    color: '#00B050',
  },
  REJECTED: {
    label: 'Rechazado',
    bg: '#FFE1E1',
    color: '#D9534F',
  },
  CANCELED: {
    label: 'Cancelado',
    bg: '#F0F0F0',
    color: '#888',
  },
};

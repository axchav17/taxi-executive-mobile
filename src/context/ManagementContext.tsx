/* eslint-disable @typescript-eslint/no-unused-vars */
import React, {
  createContext,
  useContext,
  useCallback,
  useState,
  useEffect,
  useMemo,
} from 'react';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import { Service } from '@/types/management.types';

export type ServicesByDate = Record<string, Service[]>;

export type ManagementResponse = {
  total?: number;
} & ServicesByDate;

type ManagementContextType = {
  services: ServicesByDate;
  filteredServices: ServicesByDate;
  loading: boolean;
  error: string | null;
  refreshServices: () => Promise<void>;
  activeTab: 'reservations' | 'assigned' | 'historical';
  setActiveTab: React.Dispatch<
    React.SetStateAction<'reservations' | 'assigned' | 'historical'>
  >;
};

export const ManagementContext = createContext<ManagementContextType | null>(
  null,
);

export const ManagementProvider = ({ children }: any) => {
  const [services, setServices] = useState<ServicesByDate>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'reservations' | 'assigned' | 'historical'
  >('reservations');

  const refreshServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);

      const response = await axiosInstance.get<ManagementResponse>(
        '/management',
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      let data = response.data;

      if ('total' in data) {
        const { total, ...rest } = data;
        setServices(rest);
      } else {
        setServices(data);
      }
    } catch (err) {
      console.error(err);
      setError('Error al cargar los servicios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshServices();
  }, [refreshServices]);

  const filteredServices = useMemo(() => {
    let filtered: ServicesByDate = {};

    Object.keys(services).forEach(date => {
      const dayServices = services[date].filter(service => {
        if (activeTab === 'reservations') {
          return !['COMPLETED', 'CANCELED', 'REJECTED', 'ASSIGNED', "AT_DOOR", "WITH_CUSTOMER"].includes(
            service.status,
          );
        }
        if (activeTab === 'assigned') {
          return service.status === 'ASSIGNED';
        }
        return true;
      });

      if (dayServices.length > 0) {
        filtered[date] = dayServices;
      }
    });

    return filtered;
  }, [services, activeTab]);

  return (
    <ManagementContext.Provider
      value={{
        services,
        filteredServices,
        loading,
        error,
        refreshServices,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </ManagementContext.Provider>
  );
};

export const useManagement = () => {
  const context = useContext(ManagementContext);
  if (!context) {
    throw new Error(
      'useManagement debe usarse dentro de un ManagementProvider',
    );
  }
  return context;
};

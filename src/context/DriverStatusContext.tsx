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
import { Alert } from 'react-native';

type DriverStatusContextType = {
  status: 'AVAILABLE' | 'BUSY' | 'OUT_OF_SERVICE' | null;
  setStatus: React.Dispatch<
    React.SetStateAction<'AVAILABLE' | 'BUSY' | 'OUT_OF_SERVICE' | null>
  >;
  loading: boolean;
  switchStatus?: () => Promise<void>;
};

export const DriverStatusContext =
  createContext<DriverStatusContextType | null>(null);

export const DriverStatusProvider = ({ children }: any) => {
  const [status, setStatus] = useState<
    'AVAILABLE' | 'BUSY' | 'OUT_OF_SERVICE' | null
  >(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);

      const response = await axiosInstance.get('/drivers/available', {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (response.status === 200) {
        setStatus(response.data.status);
      } else {
        throw new Error('Error fetching status');
      }
    } catch (error) {
      console.error('Error fetching driver status:', error);
      Alert.alert(
        'Error',
        'No se pudo obtener el estado. Inténtalo de nuevo más tarde.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const switchStatus = useCallback(async () => {
    if (!status) return;

    setLoading(true);
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);

      // Lógica corregida: alternar entre AVAILABLE y OUT_OF_SERVICE
      const newStatus = status === 'AVAILABLE' ? 'OUT_OF_SERVICE' : 'AVAILABLE';

      const response = await axiosInstance.patch(
        '/drivers/available',
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      if (response.status === 200) {
        setStatus(response.data.status);
      } else {
        throw new Error('Error updating status');
      }
    } catch (error) {
      console.error('Error switching driver status:', error);
      Alert.alert(
        'Error',
        'No se pudo actualizar el estado. Inténtalo de nuevo más tarde.',
      );
      // Recargar el estado actual en caso de error
      fetchStatus();
    } finally {
      setLoading(false);
    }
  }, [status, fetchStatus]);

  const contextValue = useMemo(() => ({
    status,
    setStatus,
    loading,
    switchStatus,
  }), [status, loading, switchStatus]);

  return (
    <DriverStatusContext.Provider value={contextValue}>
      {children}
    </DriverStatusContext.Provider>
  );
};

export const useManagement = () => {
  const context = useContext(DriverStatusContext);
  if (!context) {
    throw new Error('useManagement must be used within a DriverStatusProvider');
  }
  return context;
};
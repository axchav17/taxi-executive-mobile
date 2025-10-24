/* eslint-disable react-native/no-inline-styles */
import { View, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import { DefaultTheme } from '@react-navigation/native';
import { ManagementResponse } from '@/context/ManagementContext';
import Text from '@/components/Text';
import { Service } from '@/types/management.types';
import ServiceCard from '@/components/services/ServiceCardHistory';

const DriverHistory = () => {
  const [servicesByDate, setServicesByDate] = useState<ManagementResponse>({});
  const [loading, setLoading] = useState(true);
  const theme = DefaultTheme;

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);

        const response = await axiosInstance.get<ManagementResponse>(
          '/services',
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          },
        );

        setServicesByDate(response.data);
      } catch (error) {
        console.log('Error al obtener servicios:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return (
      <Layout>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 12 }}>Cargando historial...</Text>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      {Object.keys(servicesByDate).length === 0 && (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text>No hay historial disponible</Text>
        </View>
      )}

      {Object.keys(servicesByDate)
        .filter(key => key !== 'total') // Evita iterar sobre la propiedad total
        .map(date => (
          <View
            key={date}
            style={{
              flex: 1,
              flexDirection: 'column',
              gap: 16,
              marginBottom: 20,
            }}
          >
            {/* Encabezado con la fecha */}
            <Text style={{ fontSize: 16, textAlign: 'center' }} weight="bold">
              {new Date(date).toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>

            {/* Iteración de servicios del día */}
            {servicesByDate[date]?.map((service: Service) => (
              <ServiceCard
                key={service.id}
                status={service.status}
                time={new Date(service.date).toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                user={`${service.client?.name} ${service.client?.last_name}`}
                from={service.origin.address}
                to={service.destination.address}
                id={service.id}
                vehicle={service.driver?.car_model}
                driver={
                  service.driver
                    ? `${service.driver.name} ${service.driver.last_name}`
                    : undefined
                }
              />
            ))}
          </View>
        ))}
    </Layout>
  );
};

export default DriverHistory;

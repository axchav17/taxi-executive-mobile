/* eslint-disable react-native/no-inline-styles */
import Layout from '@/components/Layout';
import ServiceCard from '@/components/services/ServiceCard';
import Text from '@/components/Text';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ManagementContext } from '@/context/ManagementContext';
import { Service } from '@/types/management.types';
import AtomSpinner from '@/components/AtomSpinner';

function ManagementScreen() {
  const { filteredServices, loading, refreshServices } =
    React.useContext(ManagementContext)!;

  useEffect(() => {
    const refresh = async () => refreshServices();
    refresh();
  }, [refreshServices]);

  if (loading) {
    return (
      <Layout>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <AtomSpinner size={128} />
        </View>
      </Layout>
    );
  }

  return (
    <Layout onRefresh={refreshServices}>
      {Object.keys(filteredServices).length === 0 && (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text>No hay servicios disponibles</Text>
        </View>
      )}

      {filteredServices &&
        Object.keys(filteredServices).map((date, index) => (
          <View
            key={date}
            style={{
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                textAlign: 'center',
                marginTop: index > 0 ? 12 : 0,
              }}
              weight="bold"
            >
              {new Date(date).toLocaleDateString(['es-ES'], {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>

            {filteredServices[date].map((service: Service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                status={service.status}
                vehicle={service.driver?.car_model}
                driver={
                  service.driver
                    ? `${service.driver.name} ${service.driver.last_name}`
                    : undefined
                }
                time={new Date(service.date).toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                user={`${service?.client?.name ?? ''} ${
                  service?.client?.last_name ?? ''
                }`}
                from={service.origin.address}
                to={service.destination.address}
                is_van={service.is_van}
                is_airport={service.is_airport}
              />
            ))}

            {index < Object.keys(filteredServices).length - 1 && (
              <View
                style={{
                  height: 1,
                  backgroundColor: '#b2b2b2ff',
                }}
              />
            )}
          </View>
        ))}
      {/* <Pressable
        style={{
          flex: 1,
          backgroundColor: '#3B5998',
          padding: 14,
          borderRadius: 12,
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 8,
        }}
        onPress={() => navigation.navigate('newService')}
      >
        <Text style={{ color: '#fff' }} weight="semibold">
          Crear nuevo servicio
        </Text>
      </Pressable> */}
    </Layout>
  );
}

export default ManagementScreen;

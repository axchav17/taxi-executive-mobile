/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState } from 'react';
import {
  View,
  Pressable,
  ActivityIndicator,
  Linking,
  Alert,
  Image,
} from 'react-native';
import { DefaultTheme } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import StackLayout from '@/components/StackLayout';
import Text from '@/components/Text';
import Phone from '@/components/icons/Phone';
import Whatsapp from '@/components/icons/WhatsApp';
import { AppStackParamList } from '@/types/navigation';
import { Service } from '@/types/management.types';
import axiosInstance from '@/lib/axiosInstance';
import ServiceStatusBadge from '@/components/services/StatusBadge';
import auth from '@react-native-firebase/auth';
import Wheel from '@/components/icons/Wheel';
import { 
  IdCard, 
  MessageSquare, 
  Share2Icon, 
  Wallet, 
  Plane,
  Users,
  Luggage,
  Info
} from 'lucide-react-native';
import CreditCard from '@/components/icons/CreditCard';
import MapPin from '@/components/icons/MapPin';
type Props = NativeStackScreenProps<AppStackParamList, 'service'>;

export default function ServiceScreen({ route }: Props) {
  const theme = DefaultTheme;
  const { id } = route.params;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchService() {
      try {
        setLoading(true);
        setError(null);
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);
        const { data } = await axiosInstance.get(`/management/${id}`, {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        });
        console.log(data);
        setService(data);
      } catch (err: any) {
        console.error('❌ Error fetching service:', err);
        setError('No se pudo cargar el servicio');
      } finally {
        setLoading(false);
      }
    }
    fetchService();
  }, [id]);

  // Función para obtener el texto del tipo de equipaje
  const getLuggageTypeText = (type: string | null) => {
    switch (type) {
      case 'CABIN':
        return 'Cabina 10kg';
      case 'MEDIUM':
        return 'Mediano 10-15kg';
      case 'LARGE':
        return 'Grande 15kg';
      case 'EXTRA_LARGE':
        return 'Extragrande 22kg';
      default:
        return 'No especificado';
    }
  };

  if (loading) {
    return (
      <StackLayout title="Detalle del Servicio">
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 12 }}>Cargando servicio...</Text>
        </View>
      </StackLayout>
    );
  }

  if (error) {
    return (
      <StackLayout title="Detalle del Servicio">
        <View style={{ padding: 16 }}>
          <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
        </View>
      </StackLayout>
    );
  }

  if (!service) {
    return null;
  }

  return (
    <StackLayout title="Detalle del Servicio">
      <View
        style={{
          backgroundColor: theme.colors.card,
          borderRadius: 12,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 46,
          }}
        >
          <View
            style={{
              width: '40%',
              height: '100%',
              backgroundColor: '#F8F8F8',
              borderTopLeftRadius: 12,
              borderBottomRightRadius: 12,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 12 }} weight="semibold">
              {new Date(service.date).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </View>

          <View
            style={{
              width: '60%',
              borderTopRightRadius: 12,
              padding: 8,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              height: '100%',
            }}
          >
            {service.driver && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Wheel width={22} height={22} />
                <Text
                  style={{ fontSize: 14, color: '#171A20' }}
                  weight="medium"
                >
                  {service.driver.name} {service.driver.last_name}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ padding: 16, flexDirection: 'column', gap: 16 }}>
          <ServiceStatusBadge status={service.status} />

          {/* Indicador de tipo de servicio */}
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: service.is_van ? '#FFF5F6' : '#F0F8FF',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: service.is_van ? '#EA243C' : '#3D4DDB',
              }}
            >
              <Wheel 
                width={16} 
                height={16} 
                color={service.is_van ? '#EA243C' : '#3D4DDB'} 
              />
              <Text 
                style={{ 
                  fontSize: 12, 
                  color: service.is_van ? '#EA243C' : '#3D4DDB',
                  fontWeight: '600'
                }}
              >
                {service.is_van ? 'SERVICIO VAN' : 'SERVICIO AUTO'}
              </Text>
            </View>

            {service.is_airport && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: '#F0FFF4',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: '#25CC64',
                }}
              >
                <Plane width={16} height={16} color="#25CC64" />
                <Text 
                  style={{ 
                    fontSize: 12, 
                    color: '#25CC64',
                    fontWeight: '600'
                  }}
                >
                  SERVICIO AEROPUERTO
                </Text>
              </View>
            )}
          </View>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <IdCard width={32} height={32} color="#EA243C" />
            <Text style={{ fontSize: 16, color: '#8E8C8C' }}>ID</Text>
            <Text style={{ fontSize: 18 }} weight="semibold">
              {service?.id}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Wheel
              width={32}
              height={32}
              style={{
                marginTop: 2,
                marginRight: -4,
              }}
              color="#EA243C"
            />
            <Text style={{ fontSize: 16, color: '#8E8C8C' }}>Conductor</Text>
            <Text style={{ fontSize: 18 }} weight="semibold">
              {service?.driver?.name || 'No asignado'} {service?.driver?.last_name || ''}
            </Text>
          </View>

          {/* SECCIÓN AEROPUERTO */}
          {service.is_airport && (
            <View style={{ gap: 12, padding: 16, backgroundColor: '#F8F8F8', borderRadius: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Plane width={24} height={24} color="#EA243C" />
                <Text style={{ fontSize: 18, color: '#171A20' }} weight="semibold">
                  Información del Vuelo
                </Text>
              </View>

              {/* Número de vuelo */}
              {service.flight_number && (
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Plane width={20} height={20} color="#8E8C8C" />
                  <Text style={{ fontSize: 16, color: '#8E8C8C', width: 120 }}>
                    Número de vuelo:
                  </Text>
                  <Text style={{ fontSize: 16 }} weight="semibold">
                    {service.flight_number}
                  </Text>
                </View>
              )}

              {/* Número de pasajeros */}
              {service.num_passengers && (
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Users width={20} height={20} color="#8E8C8C" />
                  <Text style={{ fontSize: 16, color: '#8E8C8C', width: 120 }}>
                    Pasajeros:
                  </Text>
                  <Text style={{ fontSize: 16 }} weight="semibold">
                    {service.num_passengers}
                  </Text>
                </View>
              )}

              {/* Número de equipaje */}
              {service.num_luggage !== null && (
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Luggage width={20} height={20} color="#8E8C8C" />
                  <Text style={{ fontSize: 16, color: '#8E8C8C', width: 120 }}>
                    Equipajes:
                  </Text>
                  <Text style={{ fontSize: 16 }} weight="semibold">
                    {service.num_luggage}
                  </Text>
                </View>
              )}

              {/* Tipo de equipaje */}
              {service.luggage_type && (
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Luggage width={20} height={20} color="#8E8C8C" />
                  <Text style={{ fontSize: 16, color: '#8E8C8C', width: 120 }}>
                    Tipo equipaje:
                  </Text>
                  <Text style={{ fontSize: 16 }} weight="semibold">
                    {getLuggageTypeText(service.luggage_type)}
                  </Text>
                </View>
              )}

              {/* Información adicional para aeropuerto */}
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <Info width={16} height={16} color="#8E8C8C" style={{ marginTop: 2 }} />
                <Text style={{ fontSize: 12, color: '#8E8C8C', flex: 1 }}>
                  Servicio especializado para aeropuerto con manejo de equipaje y horarios de vuelo.
                </Text>
              </View>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <MapPin width={24} height={24} color="#EA243C" strokeWidth={4} />
            <View style={{ flex: 1, flexDirection: 'column', gap: 4 }}>
              <Text style={{ fontSize: 16, color: '#8E8C8C' }}>
                Inicio&nbsp;{' '}
                {new Date(service.date).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
              <View
                style={{
                  padding: 12,
                  backgroundColor: '#F8F8F8',
                  borderRadius: 8,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 18 }} weight="semibold">
                  {service.origin.address}
                </Text>
                <Share2Icon
                  width={20}
                  height={20}
                  color="#EA243C"
                  onPress={() => {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      service.origin.address,
                    )}`;
                    Linking.openURL(url).catch(err =>
                      console.error('❌ Error al abrir Maps:', err),
                    );
                  }}
                />
              </View>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <MapPin width={24} height={24} color="#EA243C" strokeWidth={4} />
            <View style={{ flex: 1, flexDirection: 'column', gap: 4 }}>
              <Text style={{ fontSize: 16, color: '#8E8C8C' }}>
                Fin del viaje
              </Text>
              <View
                style={{
                  padding: 12,
                  backgroundColor: '#F8F8F8',
                  borderRadius: 8,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 18 }} weight="semibold">
                  {service.destination.address}
                </Text>
                <Share2Icon
                  width={20}
                  height={20}
                  color="#EA243C"
                  onPress={() => {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      service.destination.address,
                    )}`;
                    Linking.openURL(url).catch(err =>
                      console.error('❌ Error al abrir Maps:', err),
                    );
                  }}
                />
              </View>
            </View>
          </View>

          <View
            style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}
          >
            <MessageSquare color="#EA243C" />
            <View style={{ flex: 1, flexDirection: 'column', gap: 4 }}>
              <Text style={{ fontSize: 16, color: '#8E8C8C' }}>
                Comentarios
              </Text>
              <Text style={{ fontSize: 18 }} weight="semibold">
                {service?.comments || 'Sin comentarios'}
              </Text>
            </View>
          </View>

          <View
            style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}
          >
            <MessageSquare color="#EA243C" />
            <View style={{ flex: 1, flexDirection: 'column', gap: 4 }}>
              <Text style={{ fontSize: 16, color: '#8E8C8C' }}>
                Observaciones
              </Text>
              <Text style={{ fontSize: 18 }} weight="semibold">
                {service?.observations || 'Sin observaciones'}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable
              onPress={() => {
                const phoneNumber = `+${service?.client?.prefix}${service?.client?.phone}`;
                const url = `https://wa.me/${phoneNumber}`;
                Linking.canOpenURL(url)
                  .then(supported => {
                    if (!supported) {
                      Alert.alert(
                        'Error',
                        'No se puede abrir WhatsApp en este dispositivo',
                      );
                    } else {
                      return Linking.openURL(url);
                    }
                  })
                  .catch(err =>
                    console.error('❌ Error al abrir WhatsApp:', err),
                  );
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#25CC64',
                padding: 16,
                borderRadius: 8,
                flex: 1,
                justifyContent: 'center',
              }}
            >
              <Whatsapp width={22} height={22} color="#FFFFFF" />
              <Text style={{ fontSize: 14, color: '#FFFFFF' }}>WhatsApp</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Linking.openURL(
                  `tel:+${service?.client?.prefix}${service?.client?.phone}`,
                );
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#3D4DDB',
                padding: 16,
                borderRadius: 8,
                flex: 1,
                justifyContent: 'center',
              }}
            >
              <Phone width={22} height={22} color="#FFFFFF" />
              <Text style={{ fontSize: 14, color: '#FFFFFF' }}>Llamar</Text>
            </Pressable>
          </View>
          <View
            style={{
              padding: 16,
              borderColor: '#EAEAEA',
              borderWidth: 1,
              borderRadius: 12,
              alignItems: 'center',
              backgroundColor: '#F8F8F8',
              marginTop: 8,
              marginBottom: 16,
              gap: 16,
            }}
          >
            <Image
              source={require('@/assets/logo.png')}
              style={{ width: 90, height: 38 }}
              resizeMode="contain"
            />
            <Text style={{ fontSize: 18 }} weight="semibold">
              {service.driver?.name || 'Conductor'} {service.driver?.last_name || 'No asignado'}
            </Text>
            {service.payment_method === 'CASH' ? (
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
              >
                <Wallet
                  width={32}
                  height={32}
                  style={{ alignSelf: 'center' }}
                  color={'#EA243C'}
                />
                <Text
                  style={{
                    fontSize: 20,
                    alignSelf: 'center',
                    color: '#EA243C',
                  }}
                  weight="semibold"
                >
                  Contado
                </Text>
              </View>
            ) : (
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
              >
                <CreditCard
                  width={32}
                  height={32}
                  style={{ alignSelf: 'center' }}
                />
                <Text
                  style={{
                    fontSize: 20,
                    alignSelf: 'center',
                    color: '#EA243C',
                  }}
                  weight="semibold"
                >
                  Crédito
                </Text>
              </View>
            )}
            <View
              style={{
                flexDirection: 'column',
                gap: 8,
                width: '100%',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  gap: 8,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Text style={{ fontSize: 14, color: '#171A20' }}>
                  Total cobrado:
                </Text>
                <Text
                  style={{ fontSize: 14, color: '#171A20' }}
                  weight="semibold"
                >
                  EUR&nbsp;
                  {service.price ? service.price : service.fixed_price}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  gap: 8,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Text style={{ fontSize: 14, color: '#171A20' }}>
                  Comisión 10% + IVA 21%:
                </Text>
                <Text
                  style={{ fontSize: 14, color: '#171A20' }}
                  weight="semibold"
                >
                  EUR&nbsp;
                  {service.price
                    ? service.price * 0.1 + service.price * 0.21
                    : (service.fixed_price ?? 0) * 0.1 +
                      (service.fixed_price ?? 0) * 0.21}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </StackLayout>
  );
}
/* eslint-disable react-native/no-inline-styles */
import {
  Pressable,
  View,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import Layout from '@/components/Layout';
import { DefaultTheme } from '@react-navigation/native';
import Van from '@/components/icons/Van';
import Text from '@/components/Text';
import Clock from '@/components/icons/Clock';
import User from '@/components/icons/User';
import MapPin from '@/components/icons/MapPin';
import LocationGPS from '@/components/icons/LocationGPS';
import { CreditCardIcon } from 'lucide-react-native';
import Whatsapp from '@/components/icons/WhatsApp';
import Phone from '@/components/icons/Phone';
import SlideButton from '@/components/SlideButton';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import ConfirmModal from '@/components/ConfirmModal';
import ConfirmCancelationModal from '@/components/ConfirmCancelationModal';

const statusConfig: any = {
  UNASSIGNED: { label: 'Pendiente', bg: '#FFF2D5', color: '#FB7500' },
  ASSIGNED: { label: 'Asignado', bg: '#E9F8FF', color: '#009CE4' },
  CONFIRMED: { label: 'Confirmado', bg: '#E9F8FF', color: '#009CE4' },
  ON_ROUTE: { label: 'En camino', bg: '#E6E9FF', color: '#465BFF' },
  AT_DOOR: { label: 'En puerta', bg: '#FFEFE6', color: '#FB7500' },
  WITH_CUSTOMER: { label: 'Con el cliente', bg: '#E1F7E1', color: '#009874' },
  COMPLETED: { label: 'Completado', bg: '#E1F7E1', color: '#00B050' },
  REJECTED: { label: 'Rechazado', bg: '#FFE1E1', color: '#D9534F' },
  CANCELED: { label: 'Cancelado', bg: '#FFE1E1', color: '#D9534F' },
};

const sliderLabels: any = {
  ON_ROUTE: 'Llegué al punto',
  AT_DOOR: 'Cliente a bordo',
  WITH_CUSTOMER: 'Finalizar viaje',
};

const DriverScreen = () => {
  const theme = DefaultTheme;
  const [service, setService] = useState<any>(null);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slideEnabled, setSlideEnabled] = useState(true);

  const fetchService = useCallback(async () => {
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);
      const response = await axiosInstance.get('/drivers/latest', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      setService(response.data);
      setSlideEnabled(true);
    } catch (error: any) {
      console.error('Error fetching latest service:', error);
      if (error.response?.status === 404) {
        setService(null);
      }
    }
  }, []);

  useEffect(() => {
    fetchService();
  }, [fetchService]);

  const updateDriverAvailability = async (status: 'AVAILABLE' | 'BUSY') => {
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);
      await axiosInstance.patch(
        '/drivers/available',
        { status },
        { headers: { Authorization: `Bearer ${idToken}` } },
      );
    } catch (err) {
      console.error('Error updating driver availability:', err);
    }
  };

  const updateStatus = async (newStatus: string, observations?: string) => {
    if (!service) return;
    try {
      setLoading(true);
      setSlideEnabled(false);

      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);
      await axiosInstance.patch(
        `/management/${service.id}/status`,
        { status: newStatus, observations },
        { headers: { Authorization: `Bearer ${idToken}` } },
      );

      // Cambiar disponibilidad del conductor
      if (newStatus === 'ON_ROUTE') await updateDriverAvailability('BUSY');
      if (newStatus === 'COMPLETED')
        await updateDriverAvailability('AVAILABLE');

      await fetchService();
    } catch (error: any) {
      console.error('Error updating status:', error);
      if (error.response?.status === 404) {
        setService(null);
      } else {
        Alert.alert('Error', 'No se pudo actualizar el estado del servicio.');
      }
    } finally {
      setLoading(false);
      setSlideEnabled(true);
    }
  };

  const handleSlide = async () => {

    if (!service) return;

    const { status } = service;

    if (status === 'ON_ROUTE') await updateStatus('AT_DOOR');
    else if (status === 'AT_DOOR') await updateStatus('WITH_CUSTOMER');
    else if (status === 'WITH_CUSTOMER') setCompleteModalVisible(true);

    setSlideEnabled(true);
  };

  const handleWhatsApp = (phone: string) => {
    if (!phone) return;
    const url = `whatsapp://send?phone=${phone}`;
    Linking.canOpenURL(url)
      .then(supported => supported && Linking.openURL(url))
      .catch(() => Alert.alert('Error', 'No se pudo abrir WhatsApp.'));
  };

  const handleCall = (phone: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  if (!service) {
    return (
      <Layout>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text>No tienes servicios asignados.</Text>
        </View>
      </Layout>
    );
  }

  const { status, client, origin, destination, price, date } = service;
  const statusStyle = statusConfig[status] ?? statusConfig.UNASSIGNED;
  const showSlider = ['ON_ROUTE', 'AT_DOOR', 'WITH_CUSTOMER'].includes(status);
  const slideText = sliderLabels[status] ?? 'Desliza para continuar';
  const slideColor =
    status === 'ON_ROUTE'
      ? '#465BFF'
      : status === 'AT_DOOR'
      ? '#FB7500'
      : status === 'WITH_CUSTOMER'
      ? '#00B050'
      : '#009CE4';

  const renderDriverButtons = () => {
    if (['AT_DOOR', 'WITH_CUSTOMER', 'COMPLETED'].includes(status)) return null;

    return (
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
        {status === 'ASSIGNED' && (
          <Pressable
            onPress={() => updateStatus('CONFIRMED')}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: '#009874',
              borderRadius: 5,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ color: 'white', fontSize: 14 }} weight="semibold">
              Aceptar servicio
            </Text>
          </Pressable>
        )}

        {status === 'CONFIRMED' && (
          <Pressable
            onPress={() => updateStatus('ON_ROUTE')}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: '#009874',
              borderRadius: 5,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ color: 'white', fontSize: 14 }} weight="semibold">
              Iniciar servicio
            </Text>
          </Pressable>
        )}

        {status === 'ASSIGNED' && (
          <Pressable
            onPress={() => setRejectModalVisible(true)}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: '#FFE6E9',
              borderRadius: 5,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ color: '#EA243C', fontSize: 14 }} weight="semibold">
              Rechazar servicio
            </Text>
          </Pressable>
        )}

        {(status === 'CONFIRMED' || status === 'ON_ROUTE') && (
          <Pressable
            onPress={() => setCancelModalVisible(true)}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: '#FFE6E9',
              borderRadius: 5,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ color: '#EA243C', fontSize: 14 }} weight="semibold">
              Cancelar servicio
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <Layout onRefresh={fetchService}>
      <View style={{ paddingHorizontal: 16, gap: 16, flex: 1 }}>
        <Text weight="bold" style={{ fontSize: 18, marginBottom: 12 }}>
          Servicio actual/próximo
        </Text>

        <View
          style={{
            borderRadius: 12,
            width: '100%',
            backgroundColor: theme.colors.card,
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View
              style={{
                width: '60%',
                backgroundColor: '#F8F8F8',
                borderTopLeftRadius: 12,
                borderBottomRightRadius: 12,
                padding: 8,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 14 }} weight="semibold">
                {new Date(date).toLocaleString()}
              </Text>
            </View>

            <View
              style={{
                width: '40%',
                borderTopRightRadius: 12,
                padding: 8,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Van width={22} height={22} />
              <Text style={{ fontSize: 14 }} weight="semibold">
                Van
              </Text>
            </View>
          </View>

          <View style={{ padding: 16, gap: 12 }}>
            <View
              style={{
                width: 'auto',
                maxWidth: '60%',
                backgroundColor: statusStyle.bg,
                borderRadius: 5,
                padding: 8,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{ fontSize: 14, color: statusStyle.color }}
                weight="semibold"
              >
                {statusStyle.label}
              </Text>
            </View>

            <View style={{ width: '100%', flexDirection: 'column', gap: 12 }}>
              <Text
                style={{ fontSize: 16, color: '#8E8C8C', marginBottom: -12 }}
              >
                Inicio
              </Text>
              <View style={{ flexDirection: 'row', gap: 16 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <Clock width={18} height={18} />
                  <Text weight="medium" style={{ fontSize: 16 }}>
                    {new Date(date).toLocaleTimeString()}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <User width={18} height={18} />
                  <Text weight="medium" style={{ fontSize: 16 }}>
                    {client?.name}
                  </Text>
                </View>
              </View>

              <View
                style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}
              >
                <MapPin width={18} height={18} />
                <Text weight="medium" style={{ fontSize: 16 }}>
                  {origin?.address}
                </Text>
              </View>

              <Text
                style={{
                  fontSize: 16,
                  color: '#8E8C8C',
                  marginBottom: -12,
                }}
              >
                Fin de viaje
              </Text>
              <View
                style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}
              >
                <LocationGPS width={18} height={18} />
                <Text weight="medium" style={{ fontSize: 16 }}>
                  {destination?.address}
                </Text>
              </View>
            </View>

            <View style={{ marginTop: 12, gap: 16 }}>
              {renderDriverButtons()}

              <View
                style={{
                  padding: 16,
                  backgroundColor: '#F2F1F6',
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 9,
                  }}
                >
                  <CreditCardIcon width={32} height={32} color="#EA243C" />
                  <Text style={{ fontSize: 18 }}>Imp. Estimado</Text>
                </View>

                <Text style={{ fontSize: 26 }} weight="bold">
                  {price ? `$${price}` : '—'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View
          id="handler"
          style={{
            borderRadius: 12,
            width: '100%',
            backgroundColor: theme.colors.card,
            flexDirection: 'column',
            gap: 16,
            flex: 1,
            padding: 16,
          }}
        >
          <Text weight="bold" style={{ fontSize: 18 }}>
            En camino al punto de encuentro
          </Text>

          <View
            style={{
              padding: 16,
              borderRadius: 12,
              borderColor: '#E8E8E8',
              borderWidth: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <User width={30} height={30} />
              <Text style={{ fontSize: 16 }} weight="bold">
                {client?.name}
              </Text>
            </View>

            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <Pressable
                onPress={() => handleWhatsApp(client?.phone)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: '#25CC64',
                  padding: 16,
                  borderRadius: 8,
                }}
              >
                <Whatsapp width={22} height={22} color="#FFFFFF" />
              </Pressable>
              <Pressable
                onPress={() => handleCall(client?.phone)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: '#3D4DDB',
                  padding: 16,
                  borderRadius: 8,
                }}
              >
                <Phone width={22} height={22} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {showSlider && (
            <SlideButton
              onSlideComplete={handleSlide}
              text={slideText}
              backgroundColor={slideColor}
              disabled={!slideEnabled || loading}
              successColor="#00B050"
            />
          )}
        </View>
      </View>

      {loading && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <ActivityIndicator size="large" color="#EA243C" />
        </View>
      )}

      <ConfirmCancelationModal
        visible={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        onConfirm={obs => {
          setCancelModalVisible(false);
          updateStatus('CANCELED', obs);
        }}
        title="Cancelar servicio"
        description="Agrega una observación antes de cancelar."
      />

      <ConfirmModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onConfirm={() => {
          setRejectModalVisible(false);
          updateStatus('REJECTED');
        }}
        title="Rechazar servicio"
        description="¿Seguro que deseas rechazar este servicio?"
      />

      <ConfirmModal
        visible={completeModalVisible}
        onClose={() => setCompleteModalVisible(false)}
        onConfirm={() => {
          setCompleteModalVisible(false);
          updateStatus('COMPLETED');
        }}
        title="Finalizar servicio"
        description="¿Estás seguro de finalizar el viaje?"
      />
    </Layout>
  );
};

export default DriverScreen;

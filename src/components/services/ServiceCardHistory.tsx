/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, Pressable, Alert } from 'react-native';
import { DefaultTheme } from '@react-navigation/native';
import Text from '../Text';
import Van from '../icons/Van';
import Wheel from '../icons/Wheel';
import Clock from '../icons/Clock';
import User from '../icons/User';
import MapPin from '../icons/MapPin';
import LocationGPS from '../icons/LocationGPS';
// import notifee from '@notifee/react-native';
import { useNavigation } from '@react-navigation/native';
import { AppStackParamList } from '@/types/navigation';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ServiceStatus } from '@/types/management.types';
import { ManagementContext } from '@/context/ManagementContext';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import ConfirmCancelationModal from '../ConfirmCancelationModal';

const statusConfig: Record<
  ServiceStatus,
  { label: string; bg: string; color: string }
> = {
  UNASSIGNED: {
    label: 'Pendiente',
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
    bg: '#FFE1E1',
    color: '#D9534F',
  },
};

type ServiceCardProps = {
  status: ServiceStatus;
  vehicle?: string;
  driver?: string;
  time: string;
  user: string;
  from: string;
  to: string;
  id: number;
};

export type NavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  'tabs'
>;

function ServiceCard({
  status,
  vehicle,
  driver,
  time,
  user,
  from,
  to,
  id,
}: ServiceCardProps) {
  const theme = DefaultTheme;
  const config = statusConfig[status];
  const navigation = useNavigation<NavigationProp>();
  const [modalVisible, setModalVisible] = React.useState(false);
  const { refreshServices } = React.useContext(ManagementContext)!;

  // async function onDisplayNotification() {
  // }

  return (
    <>
      <Pressable
        onPress={() => {
          // onDisplayNotification();
          navigation.navigate('service', { id: id.toString() });
        }}
        style={({ pressed }) => [
          {
            borderRadius: 12,
            width: '100%',
            backgroundColor: theme.colors.card,
            flexDirection: 'column',
            transform: [{ scale: pressed ? 0.99 : 1 }],
            opacity: pressed ? 0.8 : 1,
          },
        ]}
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
              width: vehicle && driver ? '30%' : '100%',
              backgroundColor: config.bg,
              borderTopLeftRadius: 12,
              padding: 8,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text
              style={{ fontSize: 14, color: config.color }}
              weight="semibold"
            >
              {config.label}
            </Text>
          </View>

          <View
            style={{
              width: '70%',
              backgroundColor: '#F8F8F8',
              borderTopRightRadius: 12,
              padding: 8,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              height: '100%',
            }}
          >
            {vehicle && (
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Van width={22} height={22} />
              </View>
            )}

            {driver && (
              <>
                <View
                  style={{
                    width: 1,
                    backgroundColor: '#D4D4D4',
                    alignSelf: 'stretch',
                  }}
                />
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
                    {driver}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={{ padding: 16, flexDirection: 'column', gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View
              style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}
            >
              <Clock width={18} height={18} />
              <Text weight="medium" style={{ fontSize: 16 }}>
                {time}
              </Text>
            </View>

            <View
              style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}
            >
              <User width={18} height={18} />
              <Text weight="medium" style={{ fontSize: 16 }}>
                {user}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <MapPin width={18} height={18} />
            <Text weight="medium" style={{ fontSize: 16 }}>
              {from}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <LocationGPS width={18} height={18} />
            <Text weight="medium" style={{ fontSize: 16 }}>
              {to}
            </Text>
          </View>
        </View>
      </Pressable>
      <ConfirmCancelationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={async observations => {
          try {
            setModalVisible(false);
            const userF = auth().currentUser;
            const idToken = await userF?.getIdToken(true);

            await axiosInstance.patch(
              `/management/${id}/status`,
              { status: 'CANCELED', observations },
              {
                headers: {
                  Authorization: `Bearer ${idToken}`,
                },
              },
            );

            Alert.alert('Éxito', 'El servicio ha sido cancelado.');
            refreshServices();
          } catch (error) {
            console.error('Error cancelling service:', error);
            Alert.alert(
              'Error',
              'No se pudo cancelar el servicio. Inténtalo de nuevo.',
            );
          }
        }}
        title="Cancelar Servicio"
        description="Por favor, agrega una observación antes de confirmar la cancelación."
      />
    </>
  );
}

export default ServiceCard;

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
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Pencil, Trash2 } from 'lucide-react-native';
import { ManagementContext } from '@/context/ManagementContext';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import ConfirmCancelationModal from '../ConfirmCancelationModal';
import Airplane from '../icons/Airplane';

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
  is_van?: boolean;
  is_airport?: boolean;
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
  is_van,
  is_airport,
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
      <Swipeable
        renderRightActions={
          status !== 'CANCELED' &&
          status !== 'COMPLETED' &&
          status !== 'REJECTED'
            ? () => (
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    marginLeft: 8,
                    width: 96,
                    height: '100%',
                    gap: 4,
                    zIndex: 100,
                  }}
                >
                  {(status === 'ASSIGNED' || status === 'UNASSIGNED') && (
                    <Pressable
                      style={{
                        backgroundColor: '#009CE4',
                        borderRadius: 12,
                        paddingVertical: 8,
                        height: '48%',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '100%',
                        gap: 6,
                      }}
                      onPress={() =>
                        navigation.navigate('editService', { serviceId: id })
                      }
                    >
                      <Pencil color="#fff" width={28} height={28} />
                    </Pressable>
                  )}
                  <Pressable
                    style={{
                      backgroundColor: '#EA243C',
                      borderRadius: 12,
                      paddingVertical: 8,
                      height: '48%',
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: '100%',
                      gap: 6,
                    }}
                    onPress={() => setModalVisible(true)}
                  >
                    <Trash2 color="#fff" width={28} height={28} />
                  </Pressable>
                </View>
              )
            : undefined
        }
        overshootRight={false}
      >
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
              flex: 1,
            }}
          >
            <View
              style={{
                backgroundColor: config.bg,
                borderTopLeftRadius: 12,
                borderTopRightRadius: vehicle || driver ? 0 : 12,
                padding: 8,
                justifyContent: 'center',
                alignItems: 'center',
                flex: driver || vehicle ? 0.4 : 1,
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
                backgroundColor: '#F8F8F8',
                borderTopRightRadius: 12,
                padding: 8,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                height: '100%',
                flex: 0.6,
              }}
            >
              {is_van && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Van width={22} height={22} />
                </View>
              )}

              {is_airport && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Airplane width={22} height={22} />
                </View>
              )}

              {driver && (
                <>
                  {(is_airport || is_van) && (
                    <View
                      style={{
                        width: 1,
                        backgroundColor: '#D4D4D4',
                        alignSelf: 'stretch',
                      }}
                    />
                  )}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      flex: 1,
                    }}
                  >
                    <Wheel width={22} height={22} />
                    <Text
                      style={{ 
                        fontSize: 14, 
                        color: '#171A20',
                        flex: 1,
                      }}
                      weight="medium"
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {driver}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>

          <View style={{ padding: 16, flexDirection: 'column', gap: 4 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View
                style={{ 
                  flexDirection: 'row', 
                  gap: 12, 
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <Clock width={18} height={18} />
                <Text 
                  weight="medium" 
                  style={{ fontSize: 16 }}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {time}
                </Text>
              </View>

              <View
                style={{ 
                  flexDirection: 'row', 
                  gap: 6, 
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <User width={18} height={18} />
                <Text 
                  weight="medium" 
                  style={{ fontSize: 16 }}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {user}
                </Text>
              </View>
            </View>

            <View
              style={{ 
                flexDirection: 'row', 
                gap: 12, 
                alignItems: 'flex-start',
                minHeight: 20,
              }}
            >
              <MapPin width={18} height={18} style={{ marginTop: 1 }} />
              <Text 
                weight="medium" 
                style={{ 
                  fontSize: 16,
                  flex: 1,
                }}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {from}
              </Text>
            </View>

            <View
              style={{ 
                flexDirection: 'row', 
                gap: 12, 
                alignItems: 'flex-start',
                minHeight: 20,
              }}
            >
              <LocationGPS width={18} height={18} style={{ marginTop: 1 }} />
              <Text 
                weight="medium" 
                style={{ 
                  fontSize: 16,
                  flex: 1,
                }}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {to}
              </Text>
            </View>
          </View>
        </Pressable>
      </Swipeable>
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
        icon={<Trash2 size={32} color="#E53935" />}
      />
    </>
  );
}

export default ServiceCard;
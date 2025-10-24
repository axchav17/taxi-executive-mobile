/* eslint-disable react-native/no-inline-styles */
import { Image, Pressable, View } from 'react-native';
import React from 'react';
import StackLayout from '@/components/StackLayout';
import { AppStackParamList } from '@/types/navigation';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MessageCircle, User } from 'lucide-react-native';
import Text from '@/components/Text';
import MapPin from '@/components/icons/MapPin';

type Props = NativeStackScreenProps<AppStackParamList, 'createService'>;

const CreateServiceScreen = ({ route }: Props) => {
  const { clientId, client_name } = route.params;

  console.log('Creating service for client:', clientId, client_name);
  return (
    <StackLayout title="Crear Servicio">
      <View
        style={{
          flex: 1,
          padding: 16,
          backgroundColor: '#fff',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <View style={{ flexDirection: 'column', gap: 4 }}>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16 }}>Nombre y apellido</Text>
            <Text
              style={{
                color: '#EA243C',
                fontSize: 16,
              }}
            >
              *
            </Text>
          </View>
          <View
            style={{
              padding: 18,
              borderColor: '#EAEAEA',
              borderWidth: 1,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <User width={24} height={24} color="#EA243C" />
            <View
              style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
            />
            <Text style={{ fontSize: 18 }} weight="semibold">
              {client_name}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'column', gap: 4 }}>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16 }}>Origen</Text>
            <Text
              style={{
                color: '#EA243C',
                fontSize: 16,
              }}
            >
              *
            </Text>
          </View>
          <View
            style={{
              padding: 18,
              borderColor: '#EAEAEA',
              borderWidth: 1,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <MapPin width={24} height={24} color="#EA243C" />
            <View
              style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
            />
            <Text style={{ fontSize: 18 }}>
              Aeropuerto Barajas, T4, Barajas,2802 Madrid, España
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'column', gap: 4 }}>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16 }}>Destino</Text>
            <Text
              style={{
                color: '#EA243C',
                fontSize: 16,
              }}
            >
              *
            </Text>
          </View>
          <View
            style={{
              padding: 18,
              borderColor: '#EAEAEA',
              borderWidth: 1,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <MapPin width={24} height={24} color="#EA243C" />
            <View
              style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
            />
            <Text style={{ fontSize: 18 }}>
              Aeropuerto Barajas, T4, Barajas,2802 Madrid, España
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: 16,
            width: '100%',
            flex: 1,
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <View style={{ flexDirection: 'column', gap: 4 }}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 16 }}>Fecha</Text>
              <Text
                style={{
                  color: '#EA243C',
                  fontSize: 16,
                }}
              >
                *
              </Text>
            </View>
            <View
              style={{
                padding: 18,
                borderColor: '#EAEAEA',
                borderWidth: 1,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <MapPin width={24} height={24} color="#EA243C" />
              <View
                style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
              />
              <Text style={{ fontSize: 18 }}>1</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'column', gap: 4 }}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 16 }}>Hora</Text>
              <Text
                style={{
                  color: '#EA243C',
                  fontSize: 16,
                }}
              >
                *
              </Text>
            </View>
            <View
              style={{
                padding: 18,
                borderColor: '#EAEAEA',
                borderWidth: 1,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <MapPin width={24} height={24} color="#EA243C" />
              <View
                style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
              />
              <Text style={{ fontSize: 18 }}>1</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'column', gap: 4 }}>
          <Text style={{ fontSize: 16 }}>Comentarios</Text>
          <View
            style={{
              padding: 18,
              borderColor: '#EAEAEA',
              borderWidth: 1,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <MessageCircle width={24} height={24} color="#EA243C" />
            <View
              style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }}
            />
            <Text style={{ fontSize: 14 }}>
              Aeropuerto Barajas, T4, Barajas,2802 Madrid, España
            </Text>
          </View>
        </View>

        <View
          style={{
            padding: 18,
            borderColor: '#EAEAEA',
            borderWidth: 1,
            borderRadius: 12,
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            justifyContent: 'center',
          }}
        >
          <Image
            source={require('@/assets/logo.png')}
            style={{
              width: 90,
              height: 38,
            }}
            resizeMode="contain"
          />
          <View
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
              Conductor sugerido
            </Text>
            <Text style={{ fontSize: 18 }} weight="semibold">
              Thiago Duran 9515KRC
            </Text>
          </View>

          <View
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
              Selección manual
            </Text>
          </View>
        </View>

        <Pressable
          style={{
            backgroundColor: '#EA243C',
            padding: 16,
            borderRadius: 40,
            alignItems: 'center',
            marginTop: 24,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 18 }} weight="semibold">
            Guardar
          </Text>
        </Pressable>
      </View>
    </StackLayout>
  );
};

export default CreateServiceScreen;

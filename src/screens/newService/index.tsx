/* eslint-disable react-native/no-inline-styles */
import React, { useCallback, useEffect, useState } from 'react';
import { TextInput, View, Pressable } from 'react-native';
import StackLayout from '@/components/StackLayout';
import { Search, User, Phone, Pencil } from 'lucide-react-native';
import Text from '@/components/Text';
import axiosInstance from '@/lib/axiosInstance';
import { Client, ClientAddress } from '@/types/client.types';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '@/types/navigation';
import auth from '@react-native-firebase/auth';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import AtomSpinner from '@/components/AtomSpinner';

type NavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  'newService'
>;

const NewServiceScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);
      const { data } = await axiosInstance.get<Client[]>('/clients', {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      setClients(data);
      setFilteredClients(data);
      console.log('✅ Clientes cargados:', data);
    } catch (err) {
      console.error('❌ Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (!query) {
      setFilteredClients(clients);
      return;
    }

    const lower = query.toLowerCase();
    setFilteredClients(
      clients.filter(client => {
        return (
          client.name.toLowerCase().includes(lower) ||
          client.last_name.toLowerCase().includes(lower) ||
          client.phone.toLowerCase().includes(lower) ||
          client.address?.address.toLowerCase().includes(lower) || // ✅ ahora directo
          client.secondary_address?.address.toLowerCase().includes(lower) // ✅ soporte también aquí
        );
      }),
    );
  }, [query, clients]);

  if (loading) {
    return (
      <StackLayout title="Nuevo Servicio">
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <AtomSpinner size={128} />
        </View>
      </StackLayout>
    );
  }

  return (
    <StackLayout
      title="Nuevo Servicio"
      headerComponent={
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#F8F8F8',
            borderRadius: 24,
            paddingHorizontal: 12,
            height: 44,
          }}
        >
          <TextInput
            placeholder="Buscar por nombre, telefono o dirección"
            style={{ flex: 1, fontSize: 14 }}
            value={query}
            onChangeText={setQuery}
          />
          <Search color="red" size={20} />
        </View>
      }
    >
      {filteredClients.length === 0 ? (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text>No hay clientes disponibles</Text>
        </View>
      ) : (
        filteredClients.map(client => {
          let address: ClientAddress | null = null;
          try {
            address = client.address || null;
          } catch {
            address = null;
          }

          return (
            <Swipeable
              renderRightActions={() => (
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    marginLeft: 8,
                    width: 96,
                    height: '100%',
                    gap: 8,
                  }}
                >
                  <Pressable
                    style={{
                      backgroundColor: '#009CE4',
                      borderRadius: 12,
                      height: '100%',
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: '100%',
                      gap: 6,
                    }}
                    onPress={() =>
                      navigation.navigate('editClient', { id: client.id })
                    }
                  >
                    <Pencil color="#fff" width={24} height={24} />
                    <Text
                      style={{
                        color: '#fff',
                        paddingHorizontal: 16,
                        fontSize: 12,
                      }}
                      weight="bold"
                    >
                      Editar
                    </Text>
                  </Pressable>
                </View>
              )}
              overshootRight={false}
              key={client.id}
            >
              <Pressable
                onPress={() =>
                  navigation.navigate('createService', {
                    clientId: client.id,
                    client_name: client.name + ' ' + client.last_name,
                  })
                }
                style={({ pressed }) => [
                  {
                    borderRadius: 12,
                    backgroundColor: '#fff',
                    padding: 16,
                    elevation: 2,
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                    opacity: pressed ? 0.85 : 1,
                    height: 'auto',
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <User color="red" size={18} />
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: '#171A20',
                      }}
                    >
                      {client.name} {client.last_name}
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Phone color="red" size={18} />
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: '#171A20',
                      }}
                    >
                      {client.phone}
                    </Text>
                  </View>
                </View>

                {address && (
                  <View style={{ marginTop: 12 }}>
                    <Text
                      style={{ fontSize: 14, color: '#888', marginBottom: 2 }}
                    >
                      Dirección 1
                    </Text>
                    <Text style={{ fontSize: 15, color: '#171A20' }}>
                      {address.address}
                    </Text>
                  </View>
                )}

                {client.secondary_address && (
                  <View style={{ marginTop: 12 }}>
                    <Text
                      style={{ fontSize: 14, color: '#888', marginBottom: 2 }}
                    >
                      Dirección 2
                    </Text>
                    <Text style={{ fontSize: 15, color: '#171A20' }}>
                      {client.secondary_address.address}
                    </Text>
                  </View>
                )}
              </Pressable>
            </Swipeable>
          );
        })
      )}
    </StackLayout>
  );
};

export default NewServiceScreen;

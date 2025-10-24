/* eslint-disable react-native/no-inline-styles */
import { Image, View, TouchableOpacity, TextInput } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import StackLayout from '@/components/StackLayout';
import Text from '@/components/Text';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  MessageCircle,
  User,
  Calendar,
  Clock,
  Wallet,
  Pencil,
  Info,
  UserRound,
} from 'lucide-react-native';
import AddressBottomSheet from '@/components/AddressBottomSheet';
import ConfirmModal from '@/components/ConfirmModal';
import { useNavigation } from '@react-navigation/core';
import { NavigationProp } from '@/components/services/ServiceCard';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import { Toast } from 'toastify-react-native';
import Modal from 'react-native-modal';
import { FormField } from '../newClient';
import CreditCard from '@/components/icons/CreditCard';
import AtomSpinner from '@/components/AtomSpinner';
import DateModal from '@/components/DateModal';
import Packages from '@/components/icons/Packages';
import Airplane from '@/components/icons/Airplane';
import BouncyCheckbox from 'react-native-bouncy-checkbox/build/dist/BouncyCheckbox';

export interface Driver {
  id: number;
  firebase_uid: string;
  legal_name: string;
  is_active: boolean;
  email: string;
  dni: string;
  car_brand: string;
  car_model: string;
  name: string;
  last_name: string;
  is_admin: boolean;
  status: 'AVAILABLE' | 'BUSY' | 'OUT_OF_SERVICE';
  driver_license: string;
  plates: string;
  phone: string;
  user_status: 'ACTIVE' | 'INACTIVE' | 'DELETED';
  last_penalty_at: string | null;
  last_scheduled_service_at: string | null;
  created_at: string;
  updated_at: string;
}

const validationSchema = Yup.object({
  origin: Yup.string().required('Origen requerido'),
  destination: Yup.string().required('Destino requerido'),

  date: Yup.string().when('is_inmediate', {
    is: (val: boolean) => val === true,
    then: schema => schema.nullable().notRequired(),
    otherwise: schema => schema.required('Fecha requerida'),
  }),

  time: Yup.string().when('is_inmediate', {
    is: (val: boolean) => val === true,
    then: schema => schema.nullable().notRequired(),
    otherwise: schema => schema.required('Hora requerida'),
  }),

  comments: Yup.string().max(500).nullable(),

  is_inmediate: Yup.boolean().default(false),
  is_van: Yup.boolean().default(false),
  is_airport: Yup.boolean().default(false),

  flight_number: Yup.string().when('is_airport', {
    is: (val: boolean) => val === true,
    then: schema => schema.required('Número de vuelo requerido'),
    otherwise: schema => schema.nullable().notRequired(),
  }),

  num_passengers: Yup.number()
    .typeError('Debe ser un número')
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema =>
        schema
          .required('Número de pasajeros requerido')
          .min(1, 'Debe haber al menos un pasajero'),
      otherwise: schema => schema.nullable().notRequired(),
    }),

  num_luggage: Yup.number()
    .typeError('Debe ser un número')
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema =>
        schema
          .required('Número de equipajes requerido')
          .min(0, 'Debe ser 0 o mayor'),
      otherwise: schema => schema.nullable().notRequired(),
    }),

  luggage_type: Yup.string().when('is_airport', {
    is: (val: boolean) => val === true,
    then: schema => schema.required('Tipo de equipaje requerido'),
    otherwise: schema => schema.nullable().notRequired(),
  }),

  accept_policy: Yup.boolean()
    .oneOf([true], 'Debes aceptar la política de privacidad')
    .required('Debes aceptar la política de privacidad'),
});

const EditServiceScreen = ({ route }: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [driverModalVisible, setDriverModalVisible] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const formikRef = useRef<any>(null);
  const navigation = useNavigation<NavigationProp>();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState({
    origin: '',
    destination: '',
    date: '',
    time: '',
    comments: '',
    payment_method: 'CASH',
    amount_type: 'ESTIMATED',
    amount_value: 0,
    is_inmediate: false,
    is_van: false,
    is_airport: false,
    flight_number: '',
    num_passengers: '',
    num_luggage: '',
    luggage_type: 'CABIN',
    accept_policy: false,
  });
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string>('');

  const handleConfirmSave = () => {
    setModalVisible(false);
    if (formikRef.current) {
      formikRef.current.handleSubmit();
    }
  };

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);

        const response = await axiosInstance.get(
          `/management/${route.params.serviceId}`,
          {
            headers: { Authorization: `Bearer ${idToken}` },
          },
        );

        const service = response.data;
        setInitialValues({
          origin: JSON.stringify(service.origin),
          destination: JSON.stringify(service.destination),
          date: service.date ? new Date(service.date).toISOString() : '',
          time: service.date
            ? new Date(service.date).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })
            : '',
          comments: service.comments || '',
          payment_method: service.payment_method || 'CASH',
          amount_type: service.fixed_price ? 'CLOSED' : 'ESTIMATED',
          amount_value: service.fixed_price
            ? service.fixed_price
            : service.price || 0,
          // NUEVOS CAMPOS
          is_inmediate: service.is_inmediate || false,
          is_van: service.is_van || false,
          is_airport: service.is_airport || false,
          flight_number: service.flight_number || '',
          num_passengers: service.num_passengers
            ? String(service.num_passengers)
            : '',
          num_luggage: service.num_luggage ? String(service.num_luggage) : '',
          luggage_type: service.luggage_type || 'CABIN',
          accept_policy: false,
        });

        setSelectedDriver(
          service.driver
            ? {
                id: service.driver.id,
                firebase_uid: service.driver.firebase_uid,
                legal_name: service.driver.legal_name,
                is_active: service.driver.is_active,
                email: service.driver.email,
                dni: service.driver.dni,
                car_brand: service.driver.car_brand,
                car_model: service.driver.car_model,
                name: service.driver.name,
                last_name: service.driver.last_name,
                is_admin: service.driver.is_admin,
                status: service.driver.status,
                driver_license: service.driver.driver_license,
                plates: service.driver.plates,
                phone: service.driver.phone,
                user_status: service.driver.user_status,
                last_penalty_at: service.driver.last_penalty_at,
                last_scheduled_service_at:
                  service.driver.last_scheduled_service_at,
                created_at: service.driver.created_at,
                updated_at: service.driver.updated_at,
              }
            : null,
        );
        setClientId(service.client_id);
        setClientName(
          service.client.name
            ? `${service.client.name} ${service.client.last_name}`
            : '',
        );
      } catch (error) {
        console.error('❌ Error fetching service details:', error);
        Toast.error('Error al cargar los detalles del servicio', 'bottom');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };
    fetchServiceDetails();
  }, [route.params.serviceId, navigation]);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);

        const response = await axiosInstance.get('/drivers', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        setDrivers(response.data);
      } catch (error) {
        console.error('❌ Error fetching drivers:', error);
      }
    };

    fetchDrivers();
  }, []);

  if (loading) {
    return (
      <StackLayout title="Cargando...">
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <AtomSpinner size={128} />
        </View>
      </StackLayout>
    );
  }

  return (
    <StackLayout title="Editar Servicio">
      <Formik
        innerRef={formikRef}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={async (values, { resetForm }) => {
          try {
            console.log(JSON.parse(values.origin));
            console.log(JSON.parse(values.destination));
            const user = auth().currentUser;
            const idToken = await user?.getIdToken(true);
            let fechaCompleta = null;

            if (!values.is_inmediate) {
              const [hours, minutes] = values.time.split(':');
              fechaCompleta = new Date(values.date);

              if (values.time.includes('PM') && parseInt(hours, 10) < 12) {
                fechaCompleta.setHours(parseInt(hours, 10) + 12);
              } else if (
                values.time.includes('AM') &&
                parseInt(hours, 10) === 12
              ) {
                fechaCompleta.setHours(0);
              } else {
                fechaCompleta.setHours(parseInt(hours, 10));
              }

              fechaCompleta.setMinutes(parseInt(minutes, 10));
              fechaCompleta.setSeconds(0);
              fechaCompleta.setMilliseconds(0);
              1;
            }

            await axiosInstance.put(
              `/management/${route.params.serviceId}`,
              {
                client_id: clientId ? parseInt(clientId, 10) : null,
                origin_lat: values.origin
                  ? JSON.parse(values.origin).lat
                  : null,
                origin_lng: values.origin
                  ? JSON.parse(values.origin).lng
                  : null,
                destination_lat: values.destination
                  ? JSON.parse(values.destination).lat
                  : null,
                origin_address: values.origin
                  ? JSON.parse(values.origin).address
                  : null,
                destination_address: values.destination
                  ? JSON.parse(values.destination).address
                  : null,
                destination_lng: values.destination
                  ? JSON.parse(values.destination).lng
                  : null,
                payment_method: values.payment_method,
                amount_type: values.amount_type,
                amount_value: values.amount_value,
                ...(fechaCompleta ? { date: fechaCompleta.toISOString() } : {}),
                ...(values.comments ? { comments: values.comments } : {}),
                ...(selectedDriver
                  ? { driver_id: selectedDriver?.id }
                  : {
                      driver_id: null,
                    }),
                ...(!selectedDriver ? { status: 'UNASSIGNED' } : {}),
                is_inmediate: values.is_inmediate,
                is_van: values.is_van,
                is_airport: values.is_airport,
                ...(values.is_airport
                  ? {
                      flight_number: values.flight_number,
                      num_passengers: Number(values.num_passengers),
                      num_luggage: Number(values.num_luggage),
                      luggage_type: values.luggage_type,
                    }
                  : {}),
              },
              { headers: { Authorization: `Bearer ${idToken}` } },
            );

            Toast.success('Servicio creado con éxito', 'bottom');
            resetForm();
          } catch (error) {
            console.error('❌ Error al guardar:', error, values);
            Toast.error(
              'Error al crear el servicio, intenta de nuevo',
              'bottom',
            );
          } finally {
            navigation.goBack();
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleChange,
          handleBlur,
        }) => (
          <View
            style={{
              flex: 1,
              padding: 16,
              backgroundColor: '#fff',
              borderRadius: 12,
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <View style={{ flexDirection: 'column', gap: 4 }}>
              <Text style={{ fontSize: 16 }}>Nombre y apellido</Text>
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
                  {clientName ? clientName : 'Ninguno'}
                </Text>
              </View>
            </View>

            <AddressBottomSheet
              id="origin"
              sendCoords
              label="Origen"
              value={values.origin}
              onChange={val => setFieldValue('origin', val)}
              error={touched.origin && errors.origin}
              required
            />
            <AddressBottomSheet
              id="destination"
              sendCoords
              label="Destino"
              value={values.destination}
              onChange={val => setFieldValue('destination', val)}
              error={touched.destination && errors.destination}
              required
            />

            {/* === NUEVOS CAMPOS FORM === */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <BouncyCheckbox
                size={24}
                fillColor="#EA243C"
                isChecked={values.is_inmediate}
                onPress={(checked: boolean) =>
                  setFieldValue('is_inmediate', checked)
                }
                unFillColor="transparent"
                iconStyle={{ borderColor: '#EAEAEA' }}
                innerIconStyle={{ borderWidth: 1, borderColor: '#827e7eff' }}
                style={{ width: '10%' }}
              />
              <Text style={{ fontSize: 16, marginTop: 3 }}>
                Es servicio inmediato
              </Text>
            </View>

            {/* === FECHA Y HORA === */}
            <View
              style={{
                flexDirection: 'row',
                gap: 12,
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  width: '48%',
                  opacity: values.is_inmediate ? 0.5 : 1,
                }}
              >
                <Text style={{ fontSize: 16, marginBottom: 4 }}>
                  Fecha<Text style={{ color: '#EA243C' }}>*</Text>
                </Text>
                <TouchableOpacity
                  disabled={values.is_inmediate}
                  style={{
                    padding: 18,
                    borderColor:
                      touched.date && errors.date ? '#EA243C' : '#EAEAEA',
                    borderWidth: 1,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 16,
                  }}
                  onPress={() =>
                    !values.is_inmediate && setDatePickerVisible(true)
                  }
                >
                  <Calendar width={24} height={24} color="#EA243C" />
                  <Text style={{ fontSize: 16 }}>
                    {values.date
                      ? new Date(values.date).toLocaleDateString('es-ES')
                      : 'Fecha'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  width: '48%',
                  opacity: values.is_inmediate ? 0.5 : 1,
                }}
              >
                <Text style={{ fontSize: 16, marginBottom: 4 }}>
                  Hora <Text style={{ color: '#EA243C' }}>*</Text>
                </Text>
                <TouchableOpacity
                  disabled={values.is_inmediate}
                  style={{
                    padding: 18,
                    borderColor:
                      touched.time && errors.time ? '#EA243C' : '#EAEAEA',
                    borderWidth: 1,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 16,
                  }}
                  onPress={() =>
                    !values.is_inmediate && setTimePickerVisible(true)
                  }
                >
                  <Clock width={24} height={24} color="#EA243C" />
                  <Text style={{ fontSize: 16 }}>{values.time || 'Hora'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <DateModal
              visible={datePickerVisible}
              onClose={() => setDatePickerVisible(false)}
              onConfirm={selectedDate => {
                const formattedDate = selectedDate;
                setFieldValue('date', formattedDate);
                setDatePickerVisible(false);
              }}
              title="Selecciona una fecha"
              description="Elige la fecha para el servicio"
            />
            <DateModal
              isTime
              visible={timePickerVisible}
              onClose={() => setTimePickerVisible(false)}
              onConfirm={selectedTime => {
                let hours = selectedTime.getHours();
                const minutes = selectedTime.getMinutes();
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;
                const strMinutes = minutes < 10 ? '0' + minutes : minutes;
                const formattedTime = `${hours}:${strMinutes} ${ampm}`;
                setFieldValue('time', formattedTime);
                setTimePickerVisible(false);
              }}
              title="Selecciona una hora"
              description="Elige la hora para el servicio"
            />

            {/* === VAN CHECK === */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <BouncyCheckbox
                size={24}
                fillColor="#EA243C"
                isChecked={values.is_van}
                onPress={(checked: boolean) => setFieldValue('is_van', checked)}
                unFillColor="transparent"
                iconStyle={{ borderColor: '#EAEAEA' }}
                innerIconStyle={{ borderWidth: 1, borderColor: '#827e7eff' }}
                style={{ width: '10%' }}
              />
              <Text style={{ fontSize: 16, marginTop: 3 }}>
                Es servicio con Van
              </Text>
            </View>

            {/* === AEROPUERTO CHECK === */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <BouncyCheckbox
                size={24}
                fillColor="#EA243C"
                isChecked={values.is_airport}
                onPress={(checked: boolean) =>
                  setFieldValue('is_airport', checked)
                }
                unFillColor="transparent"
                iconStyle={{ borderColor: '#EAEAEA' }}
                innerIconStyle={{ borderWidth: 1, borderColor: '#827e7eff' }}
                style={{
                  width: '10%',
                }}
              />
              <Text style={{ fontSize: 16, marginTop: 3 }}>
                Es servicio al aeropuerto
              </Text>
            </View>

            {values.is_airport && (
              <View style={{ gap: 12 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Info width={20} height={20} color="#EA243C" />
                  <Text
                    style={{ fontSize: 16, marginTop: 2 }}
                    weight="semibold"
                  >
                    Datos para clientes del aeropuerto
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
                  <FormField
                    label="Número de vuelo"
                    field="flight_number"
                    placeholder="Ej: IB1234"
                    handleChange={handleChange}
                    handleBlur={handleBlur}
                    value={values.flight_number}
                    icon={<Airplane />}
                  />

                  <FormField
                    label="Número de pasajeros"
                    field="num_passengers"
                    placeholder="Ej: 2"
                    keyboardType="numeric"
                    handleChange={handleChange}
                    handleBlur={handleBlur}
                    value={values.num_passengers?.toString()}
                    icon={<UserRound color="#EA243C" width={24} height={24} />}
                  />
                </View>

                <View style={{ gap: 12 }}>
                  <Text style={{ fontSize: 16 }}>Tipo de equipaje</Text>

                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity
                      style={{
                        flex: 1,
                        padding: 16,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          values.luggage_type === 'CABIN'
                            ? '#EA243C'
                            : '#EAEAEA',
                        backgroundColor:
                          values.luggage_type === 'CABIN'
                            ? '#FFF5F6'
                            : '#FAFAFA',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onPress={() => setFieldValue('luggage_type', 'CABIN')}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color:
                            values.luggage_type === 'CABIN'
                              ? '#EA243C'
                              : '#8E8C8C',
                        }}
                      >
                        Cabina 10kg
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={{
                        flex: 1,
                        padding: 16,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          values.luggage_type === 'MEDIUM'
                            ? '#EA243C'
                            : '#EAEAEA',
                        backgroundColor:
                          values.luggage_type === 'MEDIUM'
                            ? '#FFF5F6'
                            : '#FAFAFA',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onPress={() => setFieldValue('luggage_type', 'MEDIUM')}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color:
                            values.luggage_type === 'MEDIUM'
                              ? '#EA243C'
                              : '#8E8C8C',
                        }}
                      >
                        Mediano 10-15kg
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity
                      style={{
                        flex: 1,
                        padding: 16,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          values.luggage_type === 'LARGE'
                            ? '#EA243C'
                            : '#EAEAEA',
                        backgroundColor:
                          values.luggage_type === 'LARGE'
                            ? '#FFF5F6'
                            : '#FAFAFA',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onPress={() => setFieldValue('luggage_type', 'LARGE')}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color:
                            values.luggage_type === 'LARGE'
                              ? '#EA243C'
                              : '#8E8C8C',
                        }}
                      >
                        Grande 15kg
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={{
                        flex: 1,
                        padding: 16,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor:
                          values.luggage_type === 'EXTRA_LARGE'
                            ? '#EA243C'
                            : '#EAEAEA',
                        backgroundColor:
                          values.luggage_type === 'EXTRA_LARGE'
                            ? '#FFF5F6'
                            : '#FAFAFA',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onPress={() =>
                        setFieldValue('luggage_type', 'EXTRA_LARGE')
                      }
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color:
                            values.luggage_type === 'EXTRA_LARGE'
                              ? '#EA243C'
                              : '#8E8C8C',
                        }}
                      >
                        Extragrande 22kg
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <FormField
                  label="Cantidad de equipaje"
                  field="num_luggage"
                  placeholder="Ej: 3"
                  keyboardType="numeric"
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  value={values.num_luggage?.toString()}
                  icon={<Packages />}
                />

                <View>
                  <Text style={{ fontSize: 16, marginBottom: 4 }}>
                    Tipo de equipaje
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <Info width={20} height={20} color="#EA243C" />
                  <Text style={{ fontSize: 14, marginTop: -2 }}>
                    Estimado usuario, si le hacen facturar el equipaje de mano,
                    por favor comuniquelo antes de embarcar.{' '}
                    <Text
                      style={{
                        color: '#EA243C',
                        textDecorationLine: 'underline',
                      }}
                    >
                      Más información
                    </Text>
                  </Text>
                </View>
              </View>
            )}

            <FormField
              label="Comentarios"
              field="comments"
              placeholder="Escribe notas extra..."
              multiline
              icon={<MessageCircle width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.comments}
              error={touched.comments && errors.comments}
            />

            <View
              style={{
                padding: 18,
                borderColor: '#EAEAEA',
                borderWidth: 1,
                borderRadius: 12,
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Image
                source={require('@/assets/logo.png')}
                style={{ width: 90, height: 38 }}
                resizeMode="contain"
              />
              <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
                {selectedDriver
                  ? 'Conductor seleccionado'
                  : 'Sin conductor asignado'}
              </Text>
              <Text style={{ fontSize: 18 }} weight="semibold">
                {selectedDriver
                  ? `${selectedDriver.name} ${selectedDriver.last_name}`
                  : 'Ninguno'}
              </Text>
              <TouchableOpacity onPress={() => setDriverModalVisible(true)}>
                <Text style={{ fontSize: 16, color: '#EA243C' }}>
                  Selección manual
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor:
                    values.payment_method === 'CASH' ? '#EA243C' : '#EAEAEA',
                  backgroundColor:
                    values.payment_method === 'CASH' ? '#FFF5F6' : '#FAFAFA',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
                onPress={() => setFieldValue('payment_method', 'CASH')}
              >
                <Wallet
                  color={
                    values.payment_method === 'CASH' ? '#EA243C' : '#8E8C8C'
                  }
                />
                <Text
                  style={{
                    fontSize: 16,
                    color:
                      values.payment_method === 'CASH' ? '#EA243C' : '#8E8C8C',
                  }}
                >
                  Contado
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor:
                    values.payment_method === 'CREDIT' ? '#EA243C' : '#EAEAEA',
                  backgroundColor:
                    values.payment_method === 'CREDIT' ? '#FFF5F6' : '#FAFAFA',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
                onPress={() => setFieldValue('payment_method', 'CREDIT')}
              >
                <CreditCard
                  color={
                    values.payment_method === 'CREDIT' ? '#EA243C' : '#8E8C8C'
                  }
                />
                <Text
                  style={{
                    fontSize: 16,
                    color:
                      values.payment_method === 'CREDIT'
                        ? '#EA243C'
                        : '#8E8C8C',
                  }}
                >
                  Crédito
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor:
                    values.amount_type === 'ESTIMATED' ? '#EA243C' : '#EAEAEA',
                  backgroundColor:
                    values.amount_type === 'ESTIMATED' ? '#FFF5F6' : '#FAFAFA',
                }}
                onPress={() => {
                  setFieldValue('amount_type', 'ESTIMATED');
                  setFieldValue('amount_value', 26.3);
                }}
              >
                <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
                  Imp. estimado
                </Text>
                <Text style={{ fontSize: 22 }} weight="bold">
                  {values.amount_value.toFixed(2)} €
                </Text>
              </TouchableOpacity>

              <View
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor:
                    values.amount_type === 'CLOSED' ? '#EA243C' : '#EAEAEA',
                  backgroundColor:
                    values.amount_type === 'CLOSED' ? '#FFF5F6' : '#FAFAFA',
                }}
              >
                <TouchableOpacity
                  onPress={() => setFieldValue('amount_type', 'CLOSED')}
                >
                  <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
                    Imp. cerrado
                  </Text>
                </TouchableOpacity>
                {values.amount_type === 'CLOSED' ? (
                  <TextInput
                    style={{
                      fontSize: 22,
                      fontWeight: 'bold',
                      borderBottomWidth: 1,
                      borderBottomColor: '#EA243C',
                      paddingVertical: 4,
                    }}
                    keyboardType="numeric"
                    value={values.amount_value.toString()}
                    onChangeText={text =>
                      setFieldValue('amount_value', parseFloat(text) || 0)
                    }
                  />
                ) : (
                  <Text style={{ fontSize: 22, color: '#C0C0C0' }}>0 €</Text>
                )}
              </View>
            </View>

            {/* === CHECK DE POLÍTICA === */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <BouncyCheckbox
                size={24}
                fillColor="#EA243C"
                isChecked={values.accept_policy}
                onPress={(checked: boolean) =>
                  setFieldValue('accept_policy', checked)
                }
                unFillColor="transparent"
                iconStyle={{ borderColor: '#EAEAEA' }}
                innerIconStyle={{ borderWidth: 1, borderColor: '#827e7eff' }}
                style={{ width: '10%' }}
              />
              <Text style={{ fontSize: 16, marginTop: 3 }}>
                Acepto la política de privacidad{' '}
                <Text style={{ color: '#EA243C' }}>*</Text>
              </Text>
            </View>

            {/* === BOTÓN GUARDAR === */}
            <TouchableOpacity
              disabled={!values.accept_policy}
              style={{
                padding: 16,
                backgroundColor: values.accept_policy ? '#EA243C' : '#C4C4C4',
                borderRadius: 40,
                alignItems: 'center',
                opacity: values.accept_policy ? 1 : 0.6,
              }}
              onPress={() => setModalVisible(true)}
            >
              <Text style={{ color: '#fff', fontSize: 18 }} weight="semibold">
                Guardar
              </Text>
            </TouchableOpacity>

            <Modal
              isVisible={driverModalVisible}
              onBackdropPress={() => setDriverModalVisible(false)}
              style={{ justifyContent: 'center', margin: 20 }}
            >
              <View
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  padding: 20,
                  maxHeight: '80%',
                }}
              >
                <Text
                  style={{ fontSize: 18, marginBottom: 16 }}
                  weight="semibold"
                >
                  Selecciona un conductor
                </Text>
                <TouchableOpacity
                  style={{
                    padding: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                  }}
                  onPress={() => {
                    setSelectedDriver(null);
                    setFieldValue('driver_id', null);
                    setDriverModalVisible(false);
                  }}
                >
                  <Text style={{ fontSize: 16, color: '#EA243C' }}>
                    Ninguno
                  </Text>
                </TouchableOpacity>

                {drivers.length > 0 ? (
                  drivers.map(driver => (
                    <TouchableOpacity
                      key={driver.id}
                      style={{
                        padding: 12,
                        borderBottomWidth: 1,
                        borderBottomColor: '#eee',
                      }}
                      onPress={() => {
                        setSelectedDriver(driver);
                        setFieldValue('driver_id', driver.id);
                        setDriverModalVisible(false);
                      }}
                    >
                      <Text style={{ fontSize: 16 }}>
                        {driver.name} {driver.last_name} ({driver.car_brand} -{' '}
                        {driver.plates})
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text>No hay conductores disponibles</Text>
                )}
              </View>
            </Modal>
          </View>
        )}
      </Formik>

      <ConfirmModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmSave}
        description="Se guardarán los datos del nuevo servicio que ingresaste."
        icon={<Pencil size={32} color="#E53935" />}
      />
    </StackLayout>
  );
};

export default EditServiceScreen;

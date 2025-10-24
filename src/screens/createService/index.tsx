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
  Info,
  Save,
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
import BouncyCheckbox from 'react-native-bouncy-checkbox/build/dist/BouncyCheckbox';
import DateModal from '@/components/DateModal';
import Airplane from '@/components/icons/Airplane';
import Packages from '@/components/icons/Packages';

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
    then: schema =>
      schema
        .nullable()
        .notRequired()
        .transform(value => (value === '' ? null : value)),
    otherwise: schema =>
      schema
        .required('Fecha requerida')
        .transform(value => (value === '' ? null : value)),
  }),

  time: Yup.string().when('is_inmediate', {
    is: (val: boolean) => val === true,
    then: schema =>
      schema
        .nullable()
        .notRequired()
        .transform(value => (value === '' ? null : value)),
    otherwise: schema =>
      schema
        .required('Hora requerida')
        .transform(value => (value === '' ? null : value)),
  }),

  comments: Yup.string()
    .max(500, 'Máximo 500 caracteres')
    .nullable()
    .transform(value => (value === '' ? null : value)),

  is_inmediate: Yup.boolean().default(false),
  is_van: Yup.boolean().default(false),
  is_airport: Yup.boolean().default(false),

  flight_number: Yup.string()
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema => schema.required('Número de vuelo requerido'),
      otherwise: schema => schema.nullable().notRequired(),
    })
    .transform(value => (value === '' ? null : value)),

  num_passengers: Yup.number()
    .typeError('Debe ser un número')
    .transform((value, originalValue) => {
      // Si el campo está vacío, retornar null
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return null;
      }
      // Si es string, convertirlo a número
      return Number(originalValue);
    })
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema =>
        schema
          .required('Número de pasajeros requerido')
          .min(1, 'Debe haber al menos un pasajero')
          .typeError('Debe ser un número válido'),
      otherwise: schema => schema.nullable().notRequired(),
    }),

  num_luggage: Yup.number()
    .typeError('Debe ser un número')
    .transform((value, originalValue) => {
      // Si el campo está vacío, retornar null
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return null;
      }
      // Si es string, convertirlo a número
      return Number(originalValue);
    })
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema =>
        schema
          .required('Número de equipajes requerido')
          .min(0, 'Debe ser 0 o mayor')
          .typeError('Debe ser un número válido'),
      otherwise: schema => schema.nullable().notRequired(),
    }),

  luggage_type: Yup.string()
    .when('is_airport', {
      is: (val: boolean) => val === true,
      then: schema => schema.required('Tipo de equipaje requerido'),
      otherwise: schema => schema.nullable().notRequired(),
    })
    .transform(value => (value === '' ? null : value)),

  // ✅ CHECK COMENTADO - Eliminado de la validación
  // accept_policy: Yup.boolean()
  //   .oneOf([true], 'Debes aceptar la política de privacidad')
  //   .required('Debes aceptar la política de privacidad'),

  // Campos adicionales que no tienen validación pero necesitan transform
  payment_method: Yup.string().default('CASH'),
  amount_type: Yup.string().default('ESTIMATED'),
  amount_value: Yup.number().default(0),
  driver_id: Yup.number().nullable().default(null),
  client_id: Yup.number().required(),
});

const CreateServiceScreen = ({ route }: any) => {
  const { clientId, client_name } = route.params;
  const [modalVisible, setModalVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [driverModalVisible, setDriverModalVisible] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [estimatedPrice, setEstimatedPrice] = useState<number>(0);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  const formikRef = useRef<any>(null);
  const navigation = useNavigation<NavigationProp>();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const calculationTimeoutRef = useRef<any>(null);

  const handleConfirmSave = () => {
    setModalVisible(false);
    if (formikRef.current) {
      formikRef.current.handleSubmit();
    }
  };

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

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);

        const response = await axiosInstance.get(`/clients/${clientId}`, {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (response.data) {
          formikRef.current?.setFieldValue(
            'origin',
            JSON.stringify(response.data.address),
          );
        }
      } catch (error) {
        console.error('❌ Error fetching client:', error);
      }
    };

    fetchClient();
  }, [clientId]);

  // Función para calcular tarifas - llamada manualmente
  const calculatePrice = async () => {
    if (!formikRef.current) return;

    const values = formikRef.current.values;
    const { origin, destination, is_van } = values;

    if (!origin || !destination) {
      setEstimatedPrice(0);
      setIsCalculatingPrice(false);
      return;
    }

    try {
      setIsCalculatingPrice(true);
      const user = auth().currentUser;
      const idToken = await user?.getIdToken(true);

      const originCoords = JSON.parse(origin);
      const destinationCoords = JSON.parse(destination);

      const response = await axiosInstance.post(
        `/management/fee`,
        {
          type: is_van ? 'VAN' : 'CAR',
          coords: [
            {
              lat: originCoords.lat,
              lng: originCoords.lng,
            },
            {
              lat: destinationCoords.lat,
              lng: destinationCoords.lng,
            },
          ],
        },
        {
          headers: { Authorization: `Bearer ${idToken}` },
        },
      );

      if (response.data && response.data.estimatedPrice) {
        const newPrice = response.data.estimatedPrice;
        setEstimatedPrice(newPrice);

        // Solo actualizar el campo amount_value si está en modo ESTIMATED
        const currentAmountType = formikRef.current.values.amount_type;
        if (currentAmountType === 'ESTIMATED') {
          formikRef.current.setFieldValue('amount_value', newPrice);
        }
      }
    } catch (error) {
      console.log('❌ Error calculando tarifa:', error);
      setEstimatedPrice(0);
    } finally {
      setIsCalculatingPrice(false);
    }
  };

  // Efecto simplificado - solo calcular cuando cambian origen o destino
  useEffect(() => {
    // Limpiar timeout anterior
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
    }

    // Configurar nuevo timeout con debounce
    calculationTimeoutRef.current = setTimeout(() => {
      if (formikRef.current) {
        const { origin, destination } = formikRef.current.values;
        if (origin && destination) {
          calculatePrice();
        } else {
          setEstimatedPrice(0);
          setIsCalculatingPrice(false);
        }
      }
    }, 800); // Debounce de 800ms

    return () => {
      if (calculationTimeoutRef.current) {
        clearTimeout(calculationTimeoutRef.current);
      }
    };
  }, [
    formikRef.current?.values?.origin,
    formikRef.current?.values?.destination,
  ]);

  // Efecto separado para cambios en is_van
  useEffect(() => {
    if (formikRef.current) {
      const { origin, destination } = formikRef.current.values;
      if (origin && destination) {
        calculatePrice();
      }
    }
  }, [formikRef.current?.values?.is_van]);

  return (
    <StackLayout title="Crear Servicio">
      <Formik
        innerRef={formikRef}
        initialValues={{
          client_id: clientId,
          origin: '',
          destination: '',
          date: '',
          time: '',
          comments: '',
          driver_id: null,
          payment_method: 'CASH',
          amount_type: 'ESTIMATED',
          amount_value: 0,
          is_inmediate: false,
          is_van: false,
          is_airport: false,
          // ✅ CHECK COMENTADO - Valor inicial eliminado
          // accept_policy: false,
          flight_number: '',
          num_passengers: '',
          num_luggage: '',
          luggage_type: 'CABIN',
        }}
        validationSchema={validationSchema}
        onSubmit={async (values, { resetForm }) => {
          try {
            console.log('📤 Enviando datos:', values);

            const user = auth().currentUser;
            const idToken = await user?.getIdToken(true);
            let fechaCompleta = null;

            if (!values.is_inmediate && values.date && values.time) {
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
            }

            // Preparar datos para enviar
            const payload = {
              client_id: values.client_id,
              origin_lat: values.origin ? JSON.parse(values.origin).lat : null,
              origin_lng: values.origin ? JSON.parse(values.origin).lng : null,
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
              ...(values.comments ? { comment: values.comments } : {}),
              ...(values.driver_id ? { driver_id: values.driver_id } : {}),
              is_inmediate: values.is_inmediate,
              is_van: values.is_van,
              is_airport: values.is_airport,
              // Campos aeropuerto - solo si es aeropuerto
              ...(values.is_airport
                ? {
                    flight_number: values.flight_number,
                    num_passengers: Number(values.num_passengers),
                    num_luggage: Number(values.num_luggage),
                    luggage_type: values.luggage_type,
                  }
                : {}),
            };

            console.log('📦 Payload final:', payload);

            await axiosInstance.post('/management', payload, {
              headers: { Authorization: `Bearer ${idToken}` },
            });

            Toast.success('Servicio creado con éxito', 'bottom');
            resetForm();

            // ✅ Navegar a management en lugar de goBack
            navigation.navigate('Management' as never);
          } catch (error: any) {
            console.error('❌ Error al guardar:', error, values);
            const errorMessage =
              error.response?.data?.message ||
              'Error al crear el servicio, intenta de nuevo';
            Toast.error(errorMessage, 'bottom');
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
        }) => {
          return (
            <View
              style={{
                flex: 1,
                padding: 16,
                backgroundColor: '#fff',
                borderRadius: 12,
                flexDirection: 'column',
                gap: 16,
                width: 'auto',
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
                    {client_name}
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
                  {touched.date && errors.date && (
                    <Text
                      style={{ color: '#EA243C', fontSize: 12, marginTop: 4 }}
                    >
                      {errors.date}
                    </Text>
                  )}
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
                    <Text style={{ fontSize: 16 }}>
                      {values.time || 'Hora'}
                    </Text>
                  </TouchableOpacity>
                  {touched.time && errors.time && (
                    <Text
                      style={{ color: '#EA243C', fontSize: 12, marginTop: 4 }}
                    >
                      {errors.time}
                    </Text>
                  )}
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
                  onPress={(checked: boolean) =>
                    setFieldValue('is_van', checked)
                  }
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

                  <View
                    style={{ flexDirection: 'row', gap: 12, width: '100%' }}
                  >
                    <View style={{ flex: 1 }}>
                      <FormField
                        label="Número de vuelo"
                        field="flight_number"
                        placeholder="Ej: IB1234"
                        handleChange={handleChange}
                        handleBlur={handleBlur}
                        value={values.flight_number}
                        icon={<Airplane />}
                      />
                      {touched.flight_number && errors.flight_number && (
                        <Text
                          style={{
                            color: '#EA243C',
                            fontSize: 12,
                            marginTop: 4,
                          }}
                        >
                          {errors.flight_number}
                        </Text>
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <FormField
                        label="Número de pasajeros"
                        field="num_passengers"
                        placeholder="Ej: 2"
                        keyboardType="numeric"
                        handleChange={(text: string) => {
                          // Solo permitir números
                          const numericValue = text.replace(/[^0-9]/g, '');
                          setFieldValue('num_passengers', numericValue);
                        }}
                        handleBlur={handleBlur}
                        value={values.num_passengers?.toString()}
                        icon={
                          <UserRound color="#EA243C" width={24} height={24} />
                        }
                      />
                      {touched.num_passengers && errors.num_passengers && (
                        <Text
                          style={{
                            color: '#EA243C',
                            fontSize: 12,
                            marginTop: 4,
                          }}
                        >
                          {errors.num_passengers}
                        </Text>
                      )}
                    </View>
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
                    {touched.luggage_type && errors.luggage_type && (
                      <Text
                        style={{ color: '#EA243C', fontSize: 12, marginTop: 4 }}
                      >
                        {errors.luggage_type}
                      </Text>
                    )}
                  </View>

                  <View>
                    <FormField
                      label="Cantidad de equipaje"
                      field="num_luggage"
                      placeholder="Ej: 3"
                      keyboardType="numeric"
                      handleChange={(text: string) => {
                        // Solo permitir números
                        const numericValue = text.replace(/[^0-9]/g, '');
                        setFieldValue('num_luggage', numericValue);
                      }}
                      handleBlur={handleBlur}
                      value={values.num_luggage?.toString()}
                      icon={<Packages />}
                    />
                    {touched.num_luggage && errors.num_luggage && (
                      <Text
                        style={{ color: '#EA243C', fontSize: 12, marginTop: 4 }}
                      >
                        {errors.num_luggage}
                      </Text>
                    )}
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
                      Estimado usuario, si le hacen facturar el equipaje de
                      mano, por favor comuniquelo antes de embarcar.{' '}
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

              <View>
                <FormField
                  label="Comentarios"
                  field="comments"
                  placeholder="Escribe notas extra..."
                  multiline
                  icon={
                    <MessageCircle width={24} height={24} color="#EA243C" />
                  }
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  value={values.comments}
                  error={touched.comments && errors.comments}
                />
                {touched.comments && errors.comments && (
                  <Text
                    style={{ color: '#EA243C', fontSize: 12, marginTop: 4 }}
                  >
                    {errors.comments}
                  </Text>
                )}
              </View>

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
                    Click aquí para {selectedDriver ? 'cambiar' : 'asignar'} un
                    conductor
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
                        values.payment_method === 'CASH'
                          ? '#EA243C'
                          : '#8E8C8C',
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
                      values.payment_method === 'CREDIT'
                        ? '#EA243C'
                        : '#EAEAEA',
                    backgroundColor:
                      values.payment_method === 'CREDIT'
                        ? '#FFF5F6'
                        : '#FAFAFA',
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

              {/* SECCIÓN MEJORADA DE TARIFAS */}
              <View style={{ gap: 12 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                  Tarifa del Servicio
                </Text>

                <View style={{ flexDirection: 'row', gap: 12 }}>
                  {/* TARIFA ESTIMADA */}
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      padding: 16,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor:
                        values.amount_type === 'ESTIMATED'
                          ? '#EA243C'
                          : '#EAEAEA',
                      backgroundColor:
                        values.amount_type === 'ESTIMATED'
                          ? '#FFF5F6'
                          : '#FAFAFA',
                    }}
                    onPress={() => {
                      setFieldValue('amount_type', 'ESTIMATED');
                      // Usar la tarifa estimada calculada
                      setFieldValue('amount_value', estimatedPrice);
                    }}
                  >
                    <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
                      Importe estimado
                    </Text>
                    <Text style={{ fontSize: 22 }} weight="bold">
                      {isCalculatingPrice
                        ? 'Calculando...'
                        : estimatedPrice > 0
                        ? `${estimatedPrice.toFixed(2)} €`
                        : '0.00 €'}
                    </Text>
                    {values.origin && values.destination && (
                      <Text
                        style={{ fontSize: 12, color: '#8E8C8C', marginTop: 4 }}
                      >
                        Basado en la ruta
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* TARIFA CERRADA */}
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
                      onPress={() => {
                        setFieldValue('amount_type', 'CLOSED');
                        // Si el usuario cambia a cerrado, mantener el valor actual o poner 0
                        if (
                          !values.amount_value ||
                          values.amount_value === estimatedPrice
                        ) {
                          setFieldValue('amount_value', 0);
                        }
                      }}
                    >
                      <Text style={{ fontSize: 14, color: '#8E8C8C' }}>
                        Importe cerrado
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
                        onChangeText={text => {
                          const numericValue = text.replace(/[^0-9.,]/g, '');
                          setFieldValue(
                            'amount_value',
                            parseFloat(numericValue) || 0,
                          );
                        }}
                        placeholder="0.00"
                      />
                    ) : (
                      <Text style={{ fontSize: 22, color: '#C0C0C0' }}>
                        {values.amount_value > 0
                          ? `${values.amount_value.toFixed(2)} €`
                          : '0 €'}
                      </Text>
                    )}
                  </View>
                </View>

                {/* INFO ADICIONAL SOBRE TARIFAS */}
                {values.origin && values.destination && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Info width={16} height={16} color="#8E8C8C" />
                    <Text style={{ fontSize: 12, color: '#8E8C8C' }}>
                      {isCalculatingPrice
                        ? 'Calculando tarifa...'
                        : `Tarifa ${
                            values.is_van ? 'Van' : 'Auto'
                          } estimada: ${estimatedPrice.toFixed(2)} €`}
                    </Text>
                  </View>
                )}
              </View>

              {/* ✅ CHECK DE POLÍTICA COMENTADO */}
              {/* 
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
              {touched.accept_policy && errors.accept_policy && (
                <Text style={{ color: '#EA243C', fontSize: 12, marginTop: -8 }}>
                  {errors.accept_policy}
                </Text>
              )}
              */}

              {/* === BOTÓN GUARDAR === */}
              <TouchableOpacity
                // ✅ ELIMINADA LA VALIDACIÓN DEL CHECK
                // disabled={!values.accept_policy}
                style={{
                  padding: 16,
                  // ✅ COLOR FIJO SIN VALIDACIÓN
                  backgroundColor: '#EA243C',
                  borderRadius: 40,
                  alignItems: 'center',
                  // ✅ OPACIDAD FIJA
                  opacity: 1,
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
          );
        }}
      </Formik>

      <ConfirmModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmSave}
        description="Se guardarán los datos del nuevo servicio que ingresaste."
        icon={<Save size={32} color="#E53935" />}
      />
    </StackLayout>
  );
};

export default CreateServiceScreen;

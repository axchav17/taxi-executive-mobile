/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import StackLayout from '@/components/StackLayout';
import Text from '@/components/Text';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { User, Phone, Mail, Info, FileText, Flag } from 'lucide-react-native';
import ConfirmModal from '@/components/ConfirmModal';
import AddressBottomSheet from '@/components/AddressBottomSheet';
import { NavigationProp } from '@/components/services/ServiceCard';
import { useNavigation } from '@react-navigation/core';
import axiosInstance from '@/lib/axiosInstance';
import auth from '@react-native-firebase/auth';
import { Toast } from 'toastify-react-native';
import { Client } from '@/types/client.types';
import BouncyCheckbox from 'react-native-bouncy-checkbox/build/dist/BouncyCheckbox';

const validationSchema = Yup.object().shape({
  prefix: Yup.string().min(1).max(5).required('Prefijo requerido'),
  phone: Yup.string().min(10).max(20).required('Teléfono requerido'),
  email: Yup.string()
    .email('Correo inválido')
    .max(191)
    .required('Correo requerido'),
  name: Yup.string().min(2).max(100).required('Nombre requerido'),
  last_name: Yup.string().min(2).max(100).required('Apellido requerido'),
  info: Yup.string().max(1000).nullable(),
  address: Yup.string().required('Dirección requerida'),
  secondary_address: Yup.string().nullable(),
  additional_info: Yup.string().max(1000).nullable(),
  show_phone: Yup.boolean().default(true), // ✅ nuevo campo booleano
});

export const FormField = ({
  label,
  required,
  icon,
  placeholder,
  field,
  handleChange,
  handleBlur,
  value,
  error,
  multiline = false,
}: any) => (
  <View style={{ flexDirection: 'column', gap: 4 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontSize: 16 }}>{label}</Text>
      {required && <Text style={{ color: '#EA243C', fontSize: 16 }}>*</Text>}
    </View>
    <View
      style={{
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderColor: error ? '#EA243C' : '#EAEAEA',
        borderWidth: 1,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: multiline ? 'flex-start' : 'center',
        gap: 12,
      }}
    >
      {!multiline && icon}
      {!multiline && (
        <View style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }} />
      )}
      <TextInput
        placeholder={placeholder}
        style={{
          flex: 1,
          fontSize: 16,
          textAlignVertical: multiline ? 'top' : 'center',
          marginLeft: multiline ? 0 : -4,
        }}
        onChangeText={handleChange(field)}
        onBlur={handleBlur(field)}
        value={value}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
      />
    </View>
    {error && <Text style={{ color: '#EA243C', fontSize: 14 }}>{error}</Text>}
  </View>
);

const EditClientScreen = ({ route }: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const formikRef = useRef<any>(null);
  const navigation = useNavigation<NavigationProp>();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);

  const handleConfirmSave = () => {
    setModalVisible(false);
    if (formikRef.current) {
      formikRef.current.handleSubmit();
    }
  };

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const user = auth().currentUser;
        const idToken = await user?.getIdToken(true);
        const { data } = await axiosInstance.get<Client>(
          `/clients/${route.params.id}`,
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          },
        );
        setClient(data);
      } catch (error) {
        console.error('❌ Error fetching client:', error);
        Toast.error(
          'Error al cargar el cliente, intenta de nuevo más tarde',
          'bottom',
        );
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [route.params]);

  if (loading) {
    return (
      <StackLayout title="Editar Cliente">
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text>Cargando...</Text>
        </View>
      </StackLayout>
    );
  }

  return (
    <StackLayout title="Editar Cliente">
      <Formik
        innerRef={formikRef}
        enableReinitialize
        initialValues={{
          prefix: client?.prefix || '',
          phone: client?.phone || '',
          email: client?.email || '',
          name: client?.name || '',
          last_name: client?.last_name || '',
          info: client?.info || '',
          address: client?.address ? JSON.stringify(client.address) : '',
          secondary_address: client?.secondary_address
            ? JSON.stringify(client.secondary_address)
            : '',
          additional_info: client?.additional_info || '',
          show_phone: client?.show_phone ?? true, // ✅ valor por defecto
        }}
        validationSchema={validationSchema}
        onSubmit={async (values, { resetForm }) => {
          try {
            const user = auth().currentUser;
            const idToken = await user?.getIdToken(true);
            await axiosInstance.patch(
              `/clients/${route.params.id}`,
              {
                ...values,
                address: JSON.parse(values.address),
                ...(values.secondary_address
                  ? { secondary_address: JSON.parse(values.secondary_address) }
                  : { secondary_address: null }),
                show_phone: values.show_phone,
              },
              {
                headers: {
                  Authorization: `Bearer ${idToken}`,
                },
              },
            );
            console.log('✅ Valores guardados:', values);
            Toast.success('Cliente creado con éxito', 'bottom');
            navigation.goBack();
            resetForm();
          } catch (error) {
            console.error('❌ Error al guardar:', error, values);
            Toast.error(
              'Error al crear el cliente, intenta de nuevo más tarde',
              'bottom',
            );
          }
        }}
      >
        {({
          handleChange,
          handleBlur,
          values,
          errors,
          touched,
          setFieldValue,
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
            <FormField
              label="Nombre"
              required
              field="name"
              placeholder="Ingresa tu nombre"
              icon={<User width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.name}
              error={touched.name && errors.name}
            />
            <FormField
              label="Apellido"
              required
              field="last_name"
              placeholder="Ingresa tu apellido"
              icon={<User width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.last_name}
              error={touched.last_name && errors.last_name}
            />
            <FormField
              label="Prefijo"
              required
              field="prefix"
              placeholder="34"
              icon={<Flag width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.prefix}
              error={touched.prefix && errors.prefix}
            />
            <FormField
              label="Teléfono"
              required
              field="phone"
              placeholder="000000000"
              icon={<Phone width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.phone}
              error={touched.phone && errors.phone}
            />
            <FormField
              label="Correo"
              required
              field="email"
              placeholder="ejemplo@correo.com"
              icon={<Mail width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.email}
              error={touched.email && errors.email}
            />

            <AddressBottomSheet
              id="address"
              label="Dirección"
              value={values.address}
              onChange={val => setFieldValue('address', val)}
              error={touched.address && errors.address}
              required
              sendCoords
            />

            <AddressBottomSheet
              id="secondary_address"
              label="Dirección Secundaria"
              value={values.secondary_address}
              onChange={val => setFieldValue('secondary_address', val)}
              error={touched.secondary_address && errors.secondary_address}
              sendCoords
            />

            <FormField
              label="Información"
              field="info"
              placeholder="Escribe información..."
              multiline
              icon={<Info width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.info}
              error={touched.info && errors.info}
            />

            <FormField
              label="Información Adicional"
              field="additional_info"
              placeholder="Notas extra..."
              multiline
              icon={<FileText width={24} height={24} color="#EA243C" />}
              handleChange={handleChange}
              handleBlur={handleBlur}
              value={values.additional_info}
              error={touched.additional_info && errors.additional_info}
            />

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
              <BouncyCheckbox
                size={24}
                fillColor="#EA243C"
                unFillColor="transparent"
                iconStyle={{ borderColor: '#EAEAEA' }}
                innerIconStyle={{
                  borderWidth: 1,
                  borderColor: '#827e7eff',
                }}
                isChecked={values.show_phone}
                onPress={(checked: boolean) =>
                  setFieldValue('show_phone', checked)
                }
                style={{ width: '10%' }}
              />
              <Text style={{ fontSize: 16, marginTop: 3 }}>
                Mostrar teléfono al conductor
              </Text>
            </View>

            <TouchableOpacity
              style={{
                marginTop: 24,
                padding: 16,
                backgroundColor: '#EA243C',
                borderRadius: 12,
                alignItems: 'center',
              }}
              onPress={() => setModalVisible(true)}
            >
              <Text style={{ color: '#fff', fontSize: 18 }} weight="semibold">
                Guardar
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Formik>

      <ConfirmModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmSave}
      />
    </StackLayout>
  );
};

export default EditClientScreen;

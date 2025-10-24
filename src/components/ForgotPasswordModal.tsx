/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Mail, Info, X } from 'lucide-react-native';
import Modal from 'react-native-modal';
import Text from '@/components/Text';
import { Formik } from 'formik';
import * as Yup from 'yup';
import auth from '@react-native-firebase/auth';

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .email('Correo inválido')
    .required('El correo es obligatorio'),
});

type ForgotPasswordModalProps = {
  visible: boolean;
  onClose: () => void;
};

const ForgotPasswordModal = ({ visible, onClose }: ForgotPasswordModalProps) => {
  const handlePasswordReset = async (email: string) => {
    try {
      await auth().sendPasswordResetEmail(email.trim());
      Alert.alert(
        'Correo enviado',
        'Hemos enviado un enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.',
      );
      onClose();
    } catch (error: any) {
      let message = 'No se pudo enviar el correo.';
      if (error.code === 'auth/invalid-email') message = 'El correo no es válido.';
      if (error.code === 'auth/user-not-found')
        message = 'No existe una cuenta con ese correo.';
      Alert.alert('Error', message);
    }
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={0.4}
    >
      <View
        style={{
          width: '100%',
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: 20,
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Botón cerrar */}
        <TouchableOpacity
          onPress={onClose}
          style={{ position: 'absolute', top: 12, right: 12 }}
        >
          <X size={24} color="#666" />
        </TouchableOpacity>

        {/* Icono */}
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: '#FFE6E9',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Info size={32} color="#EA243C" />
        </View>

        <Text style={{ fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          Recuperar contraseña
        </Text>
        <Text style={{ fontSize: 15, color: '#555', textAlign: 'center' }}>
          Ingresa el correo asociado a tu cuenta para enviarte un enlace de recuperación.
        </Text>

        <Formik
          initialValues={{ email: '' }}
          validationSchema={validationSchema}
          onSubmit={(values) => handlePasswordReset(values.email)}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <>
              {/* Input de correo */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: touched.email && errors.email ? 'red' : '#ccc',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  width: '100%',
                  height: 60,
                  backgroundColor: '#FFF',
                  marginTop: 8,
                }}
              >
                <Mail size={22} color="#EA243C" />
                <TextInput
                  placeholder="Ingresa tu correo"
                  style={{
                    flex: 1,
                    fontSize: 16,
                    marginLeft: 10,
                    fontFamily: 'Poppins-Medium',
                  }}
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              {touched.email && errors.email && (
                <Text style={{ color: '#EA243C', fontSize: 13, marginTop: 6 }}>
                  {errors.email}
                </Text>
              )}

              {/* Botones */}
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
                <TouchableOpacity
                  onPress={onClose}
                  style={{
                    flex: 1,
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: '#F2F2F2',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#333' }}>
                    Cancelar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleSubmit()}
                  style={{
                    flex: 1,
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: '#EA243C',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>
                    Enviar
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Formik>
      </View>
    </Modal>
  );
};

export default ForgotPasswordModal;

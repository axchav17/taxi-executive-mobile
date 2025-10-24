/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Info, X } from 'lucide-react-native';
import Modal from 'react-native-modal';
import Text from '@/components/Text';
import { Formik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object().shape({
  observations: Yup.string()
    .trim()
    .required('Las observaciones son obligatorias.')
    .max(255, 'Máximo 255 caracteres.'),
});

type ConfirmCancelationModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (observations: string) => void;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
};

const ConfirmCancelationModal = ({
  visible,
  onClose,
  onConfirm,
  title = 'Cancelar servicio',
  description = 'Por favor, ingresa las observaciones de cancelación.',
  icon = <Info size={32} color="#E53935" />,
}: ConfirmCancelationModalProps) => {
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
        <TouchableOpacity
          onPress={onClose}
          style={{ position: 'absolute', top: 12, right: 12 }}
        >
          <X size={24} color="#666" />
        </TouchableOpacity>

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
          {icon}
        </View>

        <Text style={{ fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          {title}
        </Text>
        <Text style={{ fontSize: 15, color: '#555', textAlign: 'center' }}>
          {description}
        </Text>

        <Formik
          initialValues={{ observations: '' }}
          validationSchema={validationSchema}
          onSubmit={values => {
            onConfirm(values.observations.trim());
          }}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => (
            <>
              <TextInput
                placeholder="Escribe las observaciones..."
                style={{
                  width: '100%',
                  minHeight: 90,
                  borderWidth: 1,
                  borderColor: '#ccc',
                  borderRadius: 12,
                  padding: 12,
                  textAlignVertical: 'top',
                  fontSize: 15,
                }}
                multiline
                maxLength={255}
                value={values.observations}
                onChangeText={handleChange('observations')}
                onBlur={handleBlur('observations')}
              />

              {touched.observations && errors.observations && (
                <Text style={{ color: '#EA243C', fontSize: 13 }}>
                  {errors.observations}
                </Text>
              )}

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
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
                  <Text
                    style={{ fontSize: 16, fontWeight: '600', color: '#333' }}
                  >
                    Cancelar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    if (!values.observations.trim()) {
                      Alert.alert(
                        'Error',
                        'Por favor, escribe las observaciones.',
                      );
                      return;
                    }
                    handleSubmit();
                  }}
                  style={{
                    flex: 1,
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: '#E53935',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}
                  >
                    Confirmar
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

export default ConfirmCancelationModal;

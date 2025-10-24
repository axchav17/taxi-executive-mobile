/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Info, X } from 'lucide-react-native';
import Text from '@/components/Text';
import Modal from 'react-native-modal';

const ConfirmModal = ({
  visible,
  onClose,
  onConfirm,
  description = 'Se guardarán los datos del nuevo cliente que ingresaste.',
  title = '¿Seguro que quieres guardar?',
  icon = <Info size={32} color="#E53935" />,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description?: string;
  title?: string;
  icon?: React.ReactNode;
}) => {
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
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#333' }}>
              Rechazar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onConfirm}
            style={{
              flex: 1,
              padding: 14,
              borderRadius: 12,
              backgroundColor: '#E53935',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>
              Aceptar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmModal;

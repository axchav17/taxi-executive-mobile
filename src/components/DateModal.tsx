/* eslint-disable react-native/no-inline-styles */
import React, { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { X } from 'lucide-react-native';
import Text from '@/components/Text';
import Modal from 'react-native-modal';
import DatePicker from 'react-native-date-picker';
import Calendar from './icons/Calendar';

const DateModal = ({
  visible,
  onClose,
  onConfirm,
  isTime = false, // nuevo prop
  description,
  title,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: (selectedValue: Date) => void;
  isTime?: boolean;
  description?: string;
  title?: string;
}) => {
  const [selectedValue, setSelectedValue] = useState(new Date());

  const handleConfirm = () => {
    onConfirm(selectedValue);
    onClose();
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
          <Calendar width={32} height={32} color="#E53935" />
        </View>

        <Text style={{ fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          {title || (isTime ? 'Seleccionar hora' : 'Seleccionar fecha')}
        </Text>

        <Text style={{ fontSize: 15, color: '#555', textAlign: 'center' }}>
          {description ||
            (isTime
              ? 'Elige la hora que deseas confirmar.'
              : 'Selecciona la fecha que deseas guardar.')}
        </Text>

        {/* DatePicker dinámico */}
        <DatePicker
          date={selectedValue}
          onDateChange={setSelectedValue}
          mode={isTime ? 'time' : 'date'}
          locale="es"
        />

        {/* Botones */}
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
              Cancelar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleConfirm}
            style={{
              flex: 1,
              padding: 14,
              borderRadius: 12,
              backgroundColor: '#E53935',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>
              Confirmar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default DateModal;

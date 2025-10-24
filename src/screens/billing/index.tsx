/* eslint-disable react-native/no-inline-styles */
import React, { useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Animated,
  Easing,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Layout from '@/components/Layout';
import Text from '@/components/Text';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Calendar } from 'lucide-react-native';

const BillingScreen = () => {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Select animado
  const [providerOpen, setProviderOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const animatedHeight = useRef(new Animated.Value(0)).current;
  const animatedOpacity = useRef(new Animated.Value(0)).current;

  const toggleProviderSelect = () => {
    if (providerOpen) {
      Animated.parallel([
        Animated.timing(animatedHeight, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
          easing: Easing.ease,
        }),
        Animated.timing(animatedOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => setProviderOpen(false));
    } else {
      setProviderOpen(true);
      Animated.parallel([
        Animated.timing(animatedHeight, {
          toValue: 120,
          duration: 250,
          useNativeDriver: false,
          easing: Easing.out(Easing.ease),
        }),
        Animated.timing(animatedOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  return (
    <Layout>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Inputs de fecha */}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowStartPicker(true)}
          >
            <Calendar width={20} height={20} color="#EA243C" />
            <Text style={styles.inputText}>
              {startDate
                ? startDate.toLocaleDateString('es-ES')
                : 'Fecha de inicio'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowEndPicker(true)}
          >
            <Calendar width={20} height={20} color="#EA243C" />
            <Text style={styles.inputText}>
              {endDate ? endDate.toLocaleDateString('es-ES') : 'Fecha de fin'}
            </Text>
          </TouchableOpacity>
        </View>

        <DateTimePickerModal
          isVisible={showStartPicker}
          mode="date"
          onConfirm={date => {
            setStartDate(date);
            setShowStartPicker(false);
          }}
          onCancel={() => setShowStartPicker(false)}
          locale="es-ES"
        />
        <DateTimePickerModal
          isVisible={showEndPicker}
          mode="date"
          onConfirm={date => {
            setEndDate(date);
            setShowEndPicker(false);
          }}
          onCancel={() => setShowEndPicker(false)}
          locale="es-ES"
        />

        {/* Select Proveedor */}
        <View>
          <TouchableOpacity style={styles.input} onPress={toggleProviderSelect}>
            <Text style={styles.inputText}>
              {selectedProvider || 'Nombre, Id proveedor'}
            </Text>
          </TouchableOpacity>
          {providerOpen && (
            <Animated.View
              style={[
                styles.dropdown,
                {
                  height: animatedHeight,
                  opacity: animatedOpacity,
                },
              ]}
            >
              {['Proveedor A', 'Proveedor B', 'Proveedor C'].map(item => (
                <TouchableOpacity
                  key={item}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setSelectedProvider(item);
                    toggleProviderSelect();
                  }}
                >
                  <Text>{item}</Text>
                </TouchableOpacity>
              ))}
            </Animated.View>
          )}
        </View>

        {/* Caja Resumen */}
        <View style={styles.card}>
          <Text style={{ marginBottom: 12 }}>
            Con los criterios aplicados se ha facturado
          </Text>

          <View style={styles.block}>
            <Text weight="semibold">Total cobrado</Text>
            <Text weight="bold" style={styles.bigNumber}>
              22.658,30 €
            </Text>
            <View style={styles.row}>
              <Text>Contado</Text>
              <Text weight="semibold">17.593,95 €</Text>
            </View>
            <View style={styles.row}>
              <Text>Crédito</Text>
              <Text weight="semibold">5.061,35 €</Text>
            </View>
          </View>

          <View style={styles.block}>
            <Text weight="semibold">Total facturado</Text>
            <Text weight="bold" style={styles.bigNumber}>
              22.861,05 €
            </Text>
            <View style={styles.row}>
              <Text>Contado</Text>
              <Text weight="semibold">17.602,40 €</Text>
            </View>
            <View style={styles.row}>
              <Text>Crédito</Text>
              <Text weight="semibold">5.258,65 €</Text>
            </View>
          </View>
        </View>

        <Text style={{ textAlign: 'center', color: '#555' }}>
          Puedes consultar el desglose de la facturación indicada en el botón
          inferior, te generará un fichero en formato excel y se enviará a su
          e-mail
        </Text>

        <TouchableOpacity style={styles.button}>
          <Text style={{ color: '#fff', fontSize: 18 }} weight="semibold">
            Generar informe
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  input: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    gap: 16,
  },
  block: {
    backgroundColor: '#F9F9F9',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  bigNumber: {
    fontSize: 20,
    marginBottom: 8,
  },
  button: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#EA243C',
    borderRadius: 40,
    alignItems: 'center',
  },
});

export default BillingScreen;

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Car, MapPin, User } from 'lucide-react-native';

const STATUS_COLOR = '#EA243C';
const INACTIVE_COLOR = '#D3D3D3';

export default function RideTimeline({ status = 'ON_ROUTE' }) {
  const isCanceled = status === 'CANCELED' || status === 'REJECTED';
  const isCompleted = status === 'COMPLETED';

  // Si está cancelado/rechazado => todo gris
  if (isCanceled) {
    return (
      <View style={styles.container}>
        <Step icon={MapPin} label="Aeropuerto" color={INACTIVE_COLOR} />
        <Step icon={User} label="Conductor asignado" color={INACTIVE_COLOR} />
        <Step icon={Car} label="Destino" color={INACTIVE_COLOR} isLast />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Punto inicial */}
      <Step
        icon={MapPin}
        label="Aeropuerto"
        color={STATUS_COLOR}
        completed={true}
      />

      {/* Conductor solo si NO está UNASSIGNED */}
      {status !== 'UNASSIGNED' && (
        <Step
          icon={User}
          label="Conductor asignado"
          color={isCompleted ? STATUS_COLOR : STATUS_COLOR}
          completed={status !== 'UNASSIGNED'}
        />
      )}

      {/* Destino */}
      <Step
        icon={Car}
        label="Destino"
        color={isCompleted ? STATUS_COLOR : INACTIVE_COLOR}
        completed={isCompleted}
        isLast
      />
    </View>
  );
}

function Step({ icon: Icon, label, color, completed, isLast }: any) {
  return (
    <View style={styles.step}>
      <View style={styles.iconContainer}>
        <Icon size={24} color={color} />
        {!isLast && (
          <View
            style={[
              styles.line,
              { backgroundColor: completed ? color : INACTIVE_COLOR },
            ]}
          />
        )}
      </View>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    padding: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginRight: 12,
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});

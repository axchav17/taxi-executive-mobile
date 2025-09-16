import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Text from './Text';
import Calendar from './icons/Calendar';
import UserCheck from './icons/UserCheck';
import Historical from './icons/Historical';

const tabs = [
  {
    key: 'reservations',
    label: 'Reservas',
    icon: Calendar,
  },
  {
    key: 'assigned',
    label: 'Asignados',
    icon: UserCheck,
  },
  {
    key: 'historical',
    label: 'Histórico',
    icon: Historical,
  },
];

export default function TabMenu() {
  const [activeTab, setActiveTab] = useState('reservations');
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useSharedValue(0);

  const TAB_WIDTH = containerWidth / tabs.length;

  const handlePress = (index: number, key: string) => {
    setActiveTab(key);
    translateX.value = withTiming(index * TAB_WIDTH, {
      duration: 400,
      easing: Easing.out(Easing.exp),
    });
  };

  const animatedIndicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View
      style={styles.container}
      onLayout={e => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {containerWidth > 0 && (
        <Animated.View
          style={[
            styles.indicator,
            { width: TAB_WIDTH },
            animatedIndicatorStyle,
          ]}
        />
      )}

      {tabs.map((tab, index) => {
        const Icon = tab.icon;

        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, { width: TAB_WIDTH }]}
            onPress={() => handlePress(index, tab.key)}
          >
            <Icon
              color={activeTab === tab.key ? '#fff' : '#A7A7A7'}
              width={22}
              height={22}
            />
            <Text
              style={[
                styles.label,
                activeTab === tab.key
                  ? styles.labelActive
                  : styles.labelInactive,
              ]}
              weight={activeTab === tab.key ? 'bold' : 'medium'}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 23,
    backgroundColor: '#F8F8F8',
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
    height: 48,
    alignItems: 'center',
    display: 'flex',
  },
  tab: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    flexDirection: 'row',
    gap: 4,
    zIndex: 1,
  },
  label: {
    fontSize: 14,
  },
  labelActive: {
    color: '#fff',
  },
  labelInactive: {
    color: '#A7A7A7',
  },
  indicator: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#e53935',
    borderRadius: 23,
  },
});

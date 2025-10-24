/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View } from 'react-native';
import Text from '@/components/Text';
import { ServiceStatus } from '@/types/management.types';
import { statusConfig } from '@/constants/statusConfig';

type Props = {
  status: ServiceStatus;
};

export default function ServiceStatusBadge({ status }: Props) {
  const config = statusConfig[status];

  return (
    <View
      style={{
        backgroundColor: config.bg,
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
      }}
    >
      <Text
        style={{
          color: config.color,
          fontSize: 14,
        }}
        weight="semibold"
      >
        {config.label}
      </Text>
    </View>
  );
}

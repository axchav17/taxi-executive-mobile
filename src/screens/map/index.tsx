/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import Layout from '@/components/Layout';
import MapView from 'react-native-maps';

const MapScreen = () => {
  return (
    <Layout>
      <MapView
        style={{ flex: 1 }}
        zoomControlEnabled
        initialRegion={{
          latitude: 37.78825,
          longitude: -122.4324,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      />
    </Layout>
  );
};

export default MapScreen;

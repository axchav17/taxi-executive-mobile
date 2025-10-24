/* eslint-disable react-native/no-inline-styles */
import { Pressable, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react-native';
import Text from './Text';
import { useBottomSheet } from '@/context/BottomSheetProvider';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import MapView, { Marker } from 'react-native-maps';
import 'react-native-get-random-values';

const BottomSheetContent: React.FC<{
  selectedLocation: { lat: number; lng: number } | null;
  selectedAddress: string;
  setSelectedLocation: React.Dispatch<
    React.SetStateAction<{ lat: number; lng: number } | null>
  >;
  setSelectedAddress: React.Dispatch<React.SetStateAction<string>>;
  onChange?: (val: string) => void;
  closeSheet: () => void;
  sendCoords?: boolean;
}> = ({
  selectedLocation,
  selectedAddress,
  setSelectedLocation,
  setSelectedAddress,
  onChange,
  closeSheet,
  sendCoords = false,
}) => {
  return (
    <View style={{ flex: 1, gap: 16 }}>
      <Text style={{ fontSize: 18, marginBottom: 16 }} weight="bold">
        Selecciona una dirección
      </Text>

      <GooglePlacesAutocomplete
        placeholder="Escribe una dirección o lugar aquí"
        onPress={(data, details = null) => {
          if (!details) return;

          console.log(
            '📍 Selección:',
            data.description,
            details.geometry.location,
          );
          setSelectedAddress(details.formatted_address || data.description);
          setSelectedLocation({
            lat: details.geometry.location.lat,
            lng: details.geometry.location.lng,
          });

          // Ejemplo: guardar la dirección seleccionada
          // setFieldValue("address", data.description);
          // closeSheet();
        }}
        query={{
          key: 'AIzaSyBRY5kIjISzo9XVDtgYFbOkvdQITXkivO0',
        }}
        autoFillOnNotFound={false}
        currentLocation={false}
        currentLocationLabel="Current location"
        debounce={0}
        disableScroll={false}
        enableHighAccuracyLocation={true}
        enablePoweredByContainer={true}
        fetchDetails={true}
        filterReverseGeocodingByTypes={[]}
        GooglePlacesDetailsQuery={{}}
        GooglePlacesSearchQuery={{
          rankby: 'distance',
          type: 'restaurant',
        }}
        GoogleReverseGeocodingQuery={{}}
        isRowScrollable={true}
        keyboardShouldPersistTaps="always"
        listUnderlayColor="#c8c7cc"
        listViewDisplayed="auto"
        keepResultsAfterBlur={false}
        minLength={1}
        nearbyPlacesAPI="GooglePlacesSearch"
        numberOfLines={1}
        onFail={() => {}}
        onNotFound={() => {}}
        onTimeout={() =>
          console.warn('google places autocomplete: request timeout')
        }
        predefinedPlaces={[]}
        predefinedPlacesAlwaysVisible={false}
        styles={{
          container: { flex: 0, zIndex: 1 },
          textInputContainer: {
            paddingHorizontal: 0,
            paddingVertical: 0,
            borderTopWidth: 0,
            borderBottomWidth: 0,
          },
          textInput: {
            padding: 18,
            borderColor: '#EAEAEA',
            borderWidth: 1,
            borderRadius: 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
          },
        }}
        suppressDefaultStyles={false}
        textInputHide={false}
        textInputProps={{}}
        timeout={20000}
      />

      <View style={{ flex: 1, minHeight: 250 }}>
        {selectedLocation ? (
          <MapView
            region={{
              latitude: selectedLocation.lat,
              longitude: selectedLocation.lng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 12,
            }}
            scrollEnabled
            zoomEnabled
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: selectedLocation.lat,
                longitude: selectedLocation.lng,
              }}
              title={selectedAddress}
              description="Ubicación seleccionada"
            />
          </MapView>
        ) : (
          <View
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#EAEAEA',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: '#F9F9F9',
            }}
          >
            <Text style={{ color: '#999' }}>
              Selecciona una dirección para ver el mapa
            </Text>
          </View>
        )}
      </View>

      {selectedLocation && (
        <Text style={{ fontSize: 12, color: '#666' }}>
          Lat: {selectedLocation.lat}, Lng: {selectedLocation.lng}
        </Text>
      )}

      <Pressable
        style={{
          backgroundColor: '#EA243C',
          padding: 16,
          borderRadius: 40,
          alignItems: 'center',
          marginTop: 24,
          opacity: selectedLocation ? 1 : 0.5,
        }}
        disabled={!selectedLocation}
        onPress={() => {
          console.log('📍 Dirección guardada:', selectedAddress);
          if (onChange) {
            if (sendCoords && selectedLocation) {
              const obj = {
                address: selectedAddress || '',
                lat: selectedLocation.lat,
                lng: selectedLocation.lng,
              };
              onChange(JSON.stringify(obj));
              closeSheet();
            } else {
              onChange(selectedAddress || '');
              closeSheet();
            }
          }
        }}
      >
        <Text style={{ color: '#fff', fontSize: 18 }} weight="semibold">
          Guardar
        </Text>
      </Pressable>
    </View>
  );
};

const AddressBottomSheet = ({
  label = 'Selecciona una dirección',
  value,
  onChange,
  error,
  id,
  required = false,
  sendCoords = false,
}: {
  label?: string;
  value?: string;
  onChange?: (val: string) => void;
  error?: string | boolean | undefined;
  id: string;
  required?: boolean;
  sendCoords?: boolean;
}) => {
  const { openSheet, isOpen, setContent, closeSheet } = useBottomSheet();
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  useEffect(() => {
    if (value) {
      const parsedValue = JSON.parse(value);
      setSelectedAddress(parsedValue.address);
      setSelectedLocation({
        lat: parsedValue.lat,
        lng: parsedValue.lng,
      });
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) {
      // setSelectedLocation(null);  setSelectedAddress('');
    } else {
      setContent(
        id,
        <BottomSheetContent
          selectedLocation={selectedLocation}
          selectedAddress={selectedAddress}
          setSelectedLocation={setSelectedLocation}
          setSelectedAddress={setSelectedAddress}
          onChange={onChange}
          closeSheet={closeSheet}
          sendCoords={sendCoords}
        />,
      );
    }
  }, [
    isOpen,
    selectedLocation,
    selectedAddress,
    id,
    setContent,
    onChange,
    closeSheet,
    sendCoords,
  ]);

  const handleOpen = () => {
    openSheet(id);
    setContent(
      id,
      <BottomSheetContent
        selectedLocation={selectedLocation}
        selectedAddress={selectedAddress}
        setSelectedLocation={setSelectedLocation}
        setSelectedAddress={setSelectedAddress}
        onChange={onChange}
        closeSheet={closeSheet}
        sendCoords={sendCoords}
      />,
    );
  };

  return (
    <View style={{ flexDirection: 'column', gap: 4 }}>
      <View
        style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
      >
        <Text style={{ fontSize: 16 }}> {label}</Text>
        {required && <Text style={{ color: '#EA243C', fontSize: 16 }}>*</Text>}
      </View>
      <TouchableOpacity
        style={{
          paddingHorizontal: 18,
          paddingVertical: 18,
          borderColor: '#EAEAEA',
          borderWidth: 1,
          borderRadius: 12,
        }}
        onPress={handleOpen}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <MapPin width={24} height={24} color="#EA243C" />
          <View style={{ width: 1, height: 24, backgroundColor: '#EAEAEA' }} />
          <Text style={{ fontSize: 16, marginTop: 2, marginLeft: -4 }}>
            {sendCoords
              ? JSON.parse(value || '{}').address || 'Selecciona una dirección'
              : value || 'Selecciona una dirección'}
          </Text>
        </View>
        {selectedLocation && (
          <MapView
            region={{
              latitude: selectedLocation.lat,
              longitude: selectedLocation.lng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            style={{
              width: '100%',
              height: 150,
              borderRadius: 12,
              marginTop: 12,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: selectedLocation.lat,
                longitude: selectedLocation.lng,
              }}
              title={selectedAddress}
              description="Ubicación seleccionada"
            />
          </MapView>
        )}
      </TouchableOpacity>

      {error && (
        <View style={{ marginTop: 4 }}>
          <Text style={{ color: '#EA243C', fontSize: 14 }}>{error}</Text>
        </View>
      )}
    </View>
  );
};

export default AddressBottomSheet;

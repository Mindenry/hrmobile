import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export const useLocation = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
      
      // Real reverse geocoding
      if (location) {
        setLoadingAddress(true);
        try {
          const geocode = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          });

          if (geocode.length > 0) {
            const place = geocode[0];
            const addressParts = [
              place.street,
              place.district,
              place.subregion,
              place.region,
              place.postalCode
            ].filter(Boolean);
            
            setAddress(addressParts.join(', '));
          } else {
            setAddress('Unknown Location');
          }
        } catch (error) {
          setAddress('Could not fetch address');
        } finally {
          setLoadingAddress(false);
        }
      }
    })();
  }, []);

  return { location, error: errorMsg, address, loadingAddress };
};

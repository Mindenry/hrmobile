import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { getBestLocation } from '../utils/location';

export const useLocation = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const current = await getBestLocation();
        if (cancelled) return;
        setLocation(current);

        setLoadingAddress(true);
        try {
          const geocode = await Location.reverseGeocodeAsync({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude
          });

          if (cancelled) return;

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
          if (!cancelled) setAddress('Could not fetch address');
        } finally {
          if (!cancelled) setLoadingAddress(false);
        }
      } catch (error: any) {
        if (cancelled) return;
        setErrorMsg(error?.message || 'Unable to determine current location');
        setLoadingAddress(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { location, error: errorMsg, address, loadingAddress };
};

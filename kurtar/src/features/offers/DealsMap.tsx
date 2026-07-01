import MapView, { Marker } from 'react-native-maps';

import { OfferWithDistance } from '@/hooks/useOffers';
import { GeoCoords } from '@/types/models';

interface Props {
  offers: OfferWithDistance[];
  origin: GeoCoords;
  onSelect: (offerId: string) => void;
}

// Native map with a marker per deal. Provider is left default (Apple on iOS,
// Google on Android) so no iOS Google Maps key is required.
export function DealsMap({ offers, origin, onSelect }: Props) {
  return (
    <MapView
      style={{ flex: 1 }}
      showsUserLocation
      initialRegion={{
        latitude: origin.lat,
        longitude: origin.lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    >
      {offers.map((o) =>
        o.restaurantLocation ? (
          <Marker
            key={o.id}
            coordinate={{
              latitude: o.restaurantLocation.lat,
              longitude: o.restaurantLocation.lng,
            }}
            title={o.title}
            description={`${o.restaurantName} · ₺${o.discountedPrice}`}
            onCalloutPress={() => onSelect(o.id)}
          />
        ) : null,
      )}
    </MapView>
  );
}

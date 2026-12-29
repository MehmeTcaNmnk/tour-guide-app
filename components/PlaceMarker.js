import { memo, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { styles } from '../styles';

// One map pin. memo = it is redrawn only when its own data changes, not on every screen update
const PlaceMarker = memo(function PlaceMarker({ place, category, isSelected, onPress }) {
  const [track, setTrack] = useState(true);
  const open = place.currentOpeningHours?.openNow === true;
  // the pin is drawn from a view, so let the map re-read it briefly when it changes
  useEffect(() => {
    setTrack(true);
    const timer = setTimeout(() => setTrack(false), 400);
    return () => clearTimeout(timer);
  }, [isSelected, open]);
  return (
    <Marker
      coordinate={place.location}
      tracksViewChanges={track}
      anchor={{ x: 0.5, y: 0.5 }}
      onPress={() => onPress(place)}
    >
      <View style={[styles.pin, { backgroundColor: category.color }, isSelected && styles.pinSelected]}>
        <Text style={styles.pinIcon}>{category.icon}</Text>
        {open && <View style={styles.pinDot} />}
      </View>
    </Marker>
  );
});

export default PlaceMarker;

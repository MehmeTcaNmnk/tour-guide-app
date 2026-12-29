import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLang } from '../languages';
import { formatDistance } from '../utils/format';
import { styles } from '../styles';
import Stars from './Stars';
import PlaceImage from './PlaceImage';

// One row of the places list (memo: rows that did not change are not redrawn)
const PlaceRow = memo(function PlaceRow({ item, icon, isFavorite, onPress }) {
  const { t } = useLang();
  const open = item.currentOpeningHours?.openNow;
  return (
    <Pressable style={({ pressed }) => [styles.item, pressed && styles.pressed]} onPress={() => onPress(item)}>
      <PlaceImage place={item} icon={icon} style={styles.thumb} width={200} />
      <View style={styles.itemText}>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {isFavorite ? '❤️ ' : ''}{item.displayName?.text}
        </Text>
        <Stars rating={item.rating} count={item.userRatingCount} />
        <Text style={styles.muted}>
          {formatDistance(item.distance, t)}
          {open !== undefined && `  ·  ${t(open ? 'openNow' : 'closed')}`}
        </Text>
      </View>
    </Pressable>
  );
});

export default PlaceRow;

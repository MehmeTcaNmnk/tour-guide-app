import { Pressable, Text, View } from 'react-native';
import { useLang } from '../languages';
import { styles } from '../styles';

// Sort options, both always visible: Nearest | Top rated
export default function SortPicker({ value, onChange }) {
  const { t } = useLang();
  const options = [
    { key: 'distance', label: `📍 ${t('nearest')}` },
    { key: 'rating', label: `⭐ ${t('topRated')}` },
  ];
  return (
    <View style={[styles.segment, styles.segmentLight]}>
      {options.map((o) => {
        const active = value === o.key;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} style={[styles.segmentItem, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && styles.white]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

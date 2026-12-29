import { Pressable, Text, View } from 'react-native';
import { RADIUS_OPTIONS } from '../constants';
import { styles } from '../styles';

// One pill with the radius options inside: 1 | 3 | 5 km
export default function RadiusPicker({ value, onChange }) {
  return (
    <View style={styles.segment}>
      {RADIUS_OPTIONS.map((r, i) => {
        const active = value === r;
        const km = r / 1000;
        return (
          <Pressable key={r} onPress={() => onChange(r)} style={[styles.segmentItem, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && styles.white]}>
              {i === RADIUS_OPTIONS.length - 1 ? `${km} km` : km}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

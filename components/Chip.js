import { Pressable, Text } from 'react-native';
import { styles } from '../styles';

// Small round option button (radius, filters, sorting)
export default function Chip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      <Text style={[styles.chipText, active && styles.white]}>{label}</Text>
    </Pressable>
  );
}

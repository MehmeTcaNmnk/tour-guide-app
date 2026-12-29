import { Pressable, Text } from 'react-native';
import { styles } from '../styles';

// Icon button with a label under it (used in the detail card)
export default function ActionButton({ icon, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

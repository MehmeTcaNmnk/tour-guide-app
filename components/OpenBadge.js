import { Text } from 'react-native';
import { useLang } from '../languages';
import { styles } from '../styles';

// Green "Open now" or red "Closed now" label (nothing if Google has no hours)
export default function OpenBadge({ place }) {
  const { t } = useLang();
  const open = place.currentOpeningHours?.openNow;
  if (open === undefined) return null;
  return (
    <Text style={[styles.badge, open ? styles.badgeOpen : styles.badgeClosed]}>
      {t(open ? 'openNow' : 'closedNow')}
    </Text>
  );
}

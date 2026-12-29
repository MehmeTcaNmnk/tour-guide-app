import { Text } from 'react-native';
import { useLang } from '../languages';
import { styles } from '../styles';

// Star rating: ★★★★☆ 4.2 (120 reviews)
export default function Stars({ rating, count, onDark }) {
  const { t } = useLang();
  const mutedStyle = onDark ? styles.mutedLight : styles.muted;
  if (!rating) return <Text style={mutedStyle}>{t('noRating')}</Text>;
  const full = Math.round(rating);
  return (
    <Text style={styles.stars}>
      {'★'.repeat(full)}{'☆'.repeat(5 - full)}
      <Text style={[styles.ratingNumber, onDark && styles.white]}> {rating.toFixed(1)}</Text>
      {!!count && <Text style={mutedStyle}> ({count.toLocaleString('en-US')} {t('reviews')})</Text>}
    </Text>
  );
}

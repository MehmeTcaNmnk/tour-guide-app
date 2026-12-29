import { Text, View } from 'react-native';
import { styles } from '../styles';

// Full-width weather bar under the search row: temperature, description and city (one line)
export default function WeatherBar({ weather }) {
  const ok = weather && typeof weather !== 'string';
  return (
    <View style={styles.weatherBar}>
      <View style={styles.weatherLine}>
        <Text style={styles.weatherMain}>{ok ? `${weather.emoji} ${weather.temp}°C` : weather ? '⚠️' : '…'}</Text>
        {ok && <Text style={styles.weatherDesc} numberOfLines={1}>{weather.description}</Text>}
        {ok && !!weather.city && <Text style={styles.weatherCity} numberOfLines={1}>📍 {weather.city}</Text>}
      </View>
    </View>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { useLang } from '../languages';
import { formatMeters, formatDistance, formatDuration } from '../utils/format';
import { styles } from '../styles';
import Stars from './Stars';
import OpenBadge from './OpenBadge';
import PlaceImage from './PlaceImage';
import ActionButton from './ActionButton';

// Detail card that slides up from the bottom
export default function PlaceCard({
  place, category, route, routeLoading, routeError, isFavorite,
  onToggleFavorite, onRoute, onDirections, onBack,
}) {
  const { t, lang } = useLang();
  const slide = useRef(new Animated.Value(220)).current;
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    Animated.spring(slide, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
    return () => Speech.stop(); // stop reading when the card closes
  }, [slide]);

  // Read the place information aloud (tap again to stop)
  const toggleSpeech = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    const info = place.editorialSummary?.text || place.formattedAddress || '';
    setSpeaking(true);
    Speech.speak(`${place.displayName?.text}. ${formatDistance(place.distance, t)}. ${info}`, {
      language: lang === 'tr' ? 'tr-TR' : 'en-US',
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const callPlace = () => Linking.openURL(`tel:${place.nationalPhoneNumber.replace(/[^\d+]/g, '')}`);
  const openWebsite = () => Linking.openURL(place.websiteUri);

  return (
    <Animated.View style={[styles.flex, { transform: [{ translateY: slide }] }]}>
      <ScrollView contentContainerStyle={styles.card}>
        <View style={styles.hero}>
          <PlaceImage place={place} icon={category.icon} style={StyleSheet.absoluteFill} width={700} />
          <View style={styles.heroTop}><OpenBadge place={place} /></View>
          <Pressable style={styles.heart} onPress={() => onToggleFavorite(place)}>
            <Text style={styles.heartText}>{isFavorite ? '❤️' : '🤍'}</Text>
          </Pressable>
          <View style={styles.heroShade}>
            <Text style={styles.heroTitle} numberOfLines={2}>{place.displayName?.text}</Text>
            <Stars rating={place.rating} count={place.userRatingCount} onDark />
          </View>
        </View>

        <Text style={styles.line}>📍 {formatDistance(place.distance, t)}  ·  {place.formattedAddress}</Text>
        {!!place.editorialSummary?.text && <Text style={styles.line}>{place.editorialSummary.text}</Text>}
        {routeLoading && <Text style={styles.muted}>{t('loadingRoute')}</Text>}
        {!!routeError && <Text style={styles.errorText}>{t(routeError)}</Text>}
        {!!route && (
          <Text style={styles.routeInfo}>
            {route.mode === 'WALK' ? '🚶' : '🚗'} {formatDuration(route.seconds, t)}  ·  {formatMeters(route.distance)}
          </Text>
        )}

        <View style={styles.actions}>
          <ActionButton icon={speaking ? '⏹' : '🔊'} label={t(speaking ? 'stop' : 'listen')} onPress={toggleSpeech} />
          {!!place.nationalPhoneNumber && <ActionButton icon="📞" label={t('call')} onPress={callPlace} />}
          {!!place.websiteUri && <ActionButton icon="🌐" label={t('website')} onPress={openWebsite} />}
          <ActionButton icon="🚶" label={t('walk')} onPress={() => onRoute('WALK')} />
          <ActionButton icon="🚗" label={t('drive')} onPress={() => onRoute('DRIVE')} />
        </View>

        <View style={styles.row}>
          <Pressable style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} onPress={onDirections}>
            <Text style={styles.white}>{t('openMaps')}</Text>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.button, styles.gray, pressed && styles.pressed]} onPress={onBack}>
            <Text style={styles.dark}>{t('back')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

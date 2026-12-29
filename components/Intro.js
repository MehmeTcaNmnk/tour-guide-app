import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useLang } from '../languages';
import { styles } from '../styles';

// Welcome screen shown for a moment when the app opens
export default function Intro({ onDone }) {
  const { t } = useLang();
  const scale = useRef(new Animated.Value(0.6)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
        Animated.timing(textFade, { toValue: 1, duration: 600, delay: 300, useNativeDriver: true }),
      ]),
      Animated.delay(900),
      Animated.timing(fade, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => onDone());
  }, []);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.intro, { opacity: fade }]}>
      <Animated.Image
        source={require('../assets/splash-icon.png')}
        style={[styles.introLogo, { transform: [{ scale }] }]}
      />
      <Animated.Text style={[styles.introTitle, { opacity: textFade }]}>Tour Guide</Animated.Text>
      <Animated.Text style={[styles.introTagline, { opacity: textFade }]}>{t('introTagline')}</Animated.Text>
    </Animated.View>
  );
}

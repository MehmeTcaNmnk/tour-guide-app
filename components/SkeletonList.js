import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { styles } from '../styles';

// Grey pulsing placeholders shown while places are loading
export default function SkeletonList() {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <View>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[styles.item, { opacity }]}>
          <View style={[styles.thumb, styles.skeleton]} />
          <View style={styles.itemText}>
            <View style={[styles.skeleton, { height: 14, width: '70%' }]} />
            <View style={[styles.skeleton, { height: 12, width: '45%', marginTop: 8 }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

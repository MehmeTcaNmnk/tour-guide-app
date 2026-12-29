import { Image, Text, View } from 'react-native';
import { photoUrl } from '../services';
import { styles } from '../styles';

// Place photo, or the category icon when the place has no photo
export default function PlaceImage({ place, icon, style, width = 400 }) {
  const uri = photoUrl(place, width);
  if (uri) return <Image source={{ uri }} style={style} />;
  return (
    <View style={[style, styles.noPhoto]}>
      <Text style={styles.noPhotoIcon}>{icon}</Text>
    </View>
  );
}

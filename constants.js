export const GREEN = '#0f7b55';
export const CATEGORIES = [
  { type: 'tourist_attraction', labelKey: 'attractions', icon: '🏛️', color: '#7a3db8' },
  { type: 'lodging', labelKey: 'hotels', icon: '🏨', color: '#1565c0' },
  { type: 'restaurant', labelKey: 'restaurants', icon: '🍴', color: '#c0392b' },
];
export const SEARCH_CATEGORY = { type: 'search', icon: '📍', color: GREEN };
export const FAV_CATEGORY = { type: 'favorites', icon: '❤️', color: '#e91e63' };
export const RADIUS_OPTIONS = [1000, 3000, 5000];

// Soft, light map style: hides shops and bus stops so our own pins stand out
export const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f3f5f4' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b7a74' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d5ecd8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#bfe3f2' }] },
];

import { createContext, useContext } from 'react';

// All texts of the app in two languages. Use t('key') to read one.
const STRINGS = {
  en: {
    attractions: 'Attractions', hotels: 'Hotels', restaurants: 'Restaurants', favorites: 'Favorites',
    searchPlaceholder: 'Search places… ',
    openNow: 'Open now', closedNow: 'Closed now', closed: 'Closed',
    openNowChip: '🟢 Open now', nearest: 'Nearest', topRated: 'Top rated',
    away: '{d} away', reviews: 'reviews', noRating: 'No rating', min: 'min', hour: 'h',
    listen: 'Listen', stop: 'Stop', call: 'Call', website: 'Website', walk: 'Walk', drive: 'Drive',
    openMaps: 'Open in Google Maps', back: 'Back', loadingRoute: 'Loading route…',
    tryAgain: '↻ Try again', noMatch: 'No places match the filters.', noResults: 'No results found nearby.',
    noFavorites: 'No favorites yet. Tap the heart on a place to save it.',
    places: 'places',
    introTagline: 'Discover places around you',
    errLocPerm: 'Location permission is required. Allow it in Settings and restart the app.',
    errLoc: 'Could not get your location. Check that GPS is on.',
    errNetwork: 'No internet connection. Check your connection and try again.',
    errNoRoute: 'No route found to this place.',
    errGoogle: 'Google services are not available right now. Please try again later.',
    errGeneric: 'Something went wrong. Please try again.',
    tipRain: '☂️ Take an umbrella and try indoor places', tipSnow: '🧥 Snowy day, dress warmly',
    tipHot: '💧 Hot day, stay hydrated', tipCold: '🧥 Chilly, dress warmly',
    tipClear: '😎 Great day for sightseeing', tipWalk: '🚶 Nice weather for a walk',
  },
  tr: {
    attractions: 'Gezilecek', hotels: 'Oteller', restaurants: 'Restoranlar', favorites: 'Favoriler',
    searchPlaceholder: 'Yer ara… ',
    openNow: 'Şu an açık', closedNow: 'Şu an kapalı', closed: 'Kapalı',
    openNowChip: '🟢 Şu an açık', nearest: 'En yakın', topRated: 'En iyi',
    away: '{d} uzakta', reviews: 'yorum', noRating: 'Puan yok', min: 'dk', hour: 'sa',
    listen: 'Dinle', stop: 'Durdur', call: 'Ara', website: 'Web', walk: 'Yürü', drive: 'Araba',
    openMaps: "Google Maps'te aç", back: 'Geri', loadingRoute: 'Rota yükleniyor…',
    tryAgain: '↻ Tekrar dene', noMatch: 'Filtrelere uyan yer yok.', noResults: 'Yakında sonuç bulunamadı.',
    noFavorites: 'Henüz favori yok. Kaydetmek için bir yerin kalp simgesine dokun.',
    places: 'yer',
    introTagline: 'Çevrendeki yerleri keşfet',
    errLocPerm: 'Konum izni gerekli. Ayarlardan izin verip uygulamayı yeniden aç.',
    errLoc: 'Konum alınamadı. GPS açık mı kontrol et.',
    errNetwork: 'İnternet bağlantısı yok. Bağlantını kontrol edip tekrar dene.',
    errNoRoute: 'Bu yere rota bulunamadı.',
    errGoogle: 'Google hizmetlerine şu an ulaşılamıyor. Lütfen daha sonra tekrar dene.',
    errGeneric: 'Bir şeyler ters gitti. Lütfen tekrar dene.',
    tipRain: '☂️ Şemsiye al, kapalı mekanlara bak', tipSnow: '🧥 Karlı bir gün, sıcak giyin',
    tipHot: '💧 Sıcak bir gün, bol su iç', tipCold: '🧥 Hava serin, sıcak giyin',
    tipClear: '😎 Gezmek için harika bir gün', tipWalk: '🚶 Yürüyüş için güzel bir hava',
  },
};

export function makeT(lang) {
  const dict = STRINGS[lang] || STRINGS.en;
  return (key, vars = {}) =>
    (dict[key] || key).replace(/\{(\w+)\}/g, (_, name) => (vars[name] !== undefined ? vars[name] : ''));
}

// Lets every component read the current language and the t() function
export const LangContext = createContext({ lang: 'en', t: makeT('en'), setLang: () => {} });
export const useLang = () => useContext(LangContext);
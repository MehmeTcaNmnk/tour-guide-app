import { GOOGLE_KEY, WEATHER_KEY } from './config';

// Results are kept in memory for 5 minutes so switching tabs back and forth is instant
const CACHE_TIME = 5 * 60 * 1000;
const cache = new Map();
function fromCache(key) {
  const hit = cache.get(key);
  return hit && Date.now() - hit.time < CACHE_TIME ? hit.value : null;
}
const toCache = (key, value) => cache.set(key, { time: Date.now(), value });

// Turns technical errors into a text key (the app shows it in the chosen language)
export function friendlyError(e) {
  const msg = String(e?.message || e || '').toLowerCase();
  if (msg.includes('network')) return 'errNetwork';
  if (msg.includes('no route')) return 'errNoRoute';
  if (['billing', 'api key', 'permission', 'not been used', 'disabled', 'quota'].some((w) => msg.includes(w))) {
    return 'errGoogle';
  }
  return 'errGeneric';
}

const FIELDS = [
  'id', 'displayName', 'location', 'formattedAddress', 'rating', 'userRatingCount',
  'editorialSummary', 'photos', 'currentOpeningHours', 'nationalPhoneNumber', 'websiteUri',
].map((f) => `places.${f}`).join(',');

// Sends a request to the Google Places API (New) and returns the list of places
async function placesRequest(path, body, lang) {
  const key = path + lang + JSON.stringify(body);
  const cached = fromCache(key);
  if (cached) return cached;
  const res = await fetch(`https://places.googleapis.com/v1/places${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_KEY,
      'X-Goog-FieldMask': FIELDS,
    },
    body: JSON.stringify({ maxResultCount: 20, languageCode: lang, ...body }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Could not load places');
  toCache(key, data.places || []);
  return data.places || [];
}

const circle = ({ latitude, longitude }, radius) => ({ center: { latitude, longitude }, radius });

// Places of one category around the user
export function getNearbyPlaces(type, coords, radius, lang = 'en') {
  return placesRequest(':searchNearby', {
    includedTypes: [type],
    locationRestriction: { circle: circle(coords, radius) },
  }, lang);
}

// Free text search ("pizza", "museum"...) around the user
export function searchPlaces(query, coords, radius, lang = 'en') {
  return placesRequest(':searchText', {
    textQuery: query,
    locationBias: { circle: circle(coords, radius) },
  }, lang);
}

// Google Routes API: route line between two points (mode: 'WALK' or 'DRIVE')
export async function getRoute(from, to, mode) {
  const key = [mode, from.latitude, from.longitude, to.latitude, to.longitude].join('|');
  const cached = fromCache(key);
  if (cached) return cached;
  const point = ({ latitude, longitude }) => ({ location: { latLng: { latitude, longitude } } });
  const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_KEY,
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
    },
    body: JSON.stringify({ origin: point(from), destination: point(to), travelMode: mode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Could not load route');
  const route = data.routes?.[0];
  if (!route) throw new Error('No route found');
  const result = {
    points: decodePolyline(route.polyline.encodedPolyline),
    distance: route.distanceMeters,
    seconds: parseInt(route.duration, 10),
  };
  toCache(key, result);
  return result;
}

// Turns Google's encoded polyline text into a list of map points
function decodePolyline(text) {
  const points = [];
  let i = 0, lat = 0, lng = 0;
  const next = () => {
    let b, shift = 0, result = 0;
    do {
      b = text.charCodeAt(i++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < text.length) {
    lat += next();
    lng += next();
    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}

// Photo URL of a place (first photo), or null if the place has no photo
export function photoUrl(place, width = 400) {
  const name = place.photos?.[0]?.name;
  return name
    ? `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${width}&key=${GOOGLE_KEY}`
    : null;
}

// Pick an emoji for an OpenWeather condition id (icon ends with "n" at night)
function weatherEmoji(id, icon) {
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 600) return '🌧️';
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800) return icon.endsWith('n') ? '🌙' : '☀️';
  if (id <= 802) return '⛅';
  return '☁️';
}

// OpenWeather: current weather as an object
export async function getWeather({ latitude, longitude }, lang = 'en') {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&lang=${lang}&appid=${WEATHER_KEY}`
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Could not load weather');
  const w = data.weather[0];
  return {
    city: data.name,
    temp: Math.round(data.main.temp),
    description: w.description.charAt(0).toUpperCase() + w.description.slice(1),
    emoji: weatherEmoji(w.id, w.icon),
    condition: w.id,
  };
}
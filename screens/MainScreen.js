import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, LayoutAnimation, Linking, PanResponder, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MapView from 'react-native-maps';
import { Circle, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { friendlyError, getNearbyPlaces, getRoute, getWeather, searchPlaces } from '../services';
import { useLang } from '../languages';
import { CATEGORIES, SEARCH_CATEGORY, FAV_CATEGORY, MAP_STYLE } from '../constants';
import { distanceInMeters } from '../utils/geo';
import { ratingScore, weatherTipKey } from '../utils/helpers';
import { styles } from '../styles';
import Chip from '../components/Chip';
import RadiusPicker from '../components/RadiusPicker';
import SortPicker from '../components/SortPicker';
import WeatherBar from '../components/WeatherBar';
import SkeletonList from '../components/SkeletonList';
import PlaceCard from '../components/PlaceCard';
import PlaceMarker from '../components/PlaceMarker';
import PlaceRow from '../components/PlaceRow';
import Intro from '../components/Intro';

export default function MainScreen() {
  const { t, lang, setLang } = useLang();
  const mapRef = useRef(null);
  const seeded = useRef(false); // true when the list was restored from the phone's storage
  const [coords, setCoords] = useState(null);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [showFavs, setShowFavs] = useState(false);
  const [favorites, setFavorites] = useState({});
  const [favLoaded, setFavLoaded] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [radius, setRadius] = useState(3000);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sortBy, setSortBy] = useState('distance');
  const [places, setPlaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [mapMode, setMapMode] = useState(false); // true = bigger map, smaller list

  // Swipe the handle of the bottom panel up or down (or tap it) to give the map more room
  const handlePan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, g) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        if (g.dy < -25) setMapMode(false);
        else if (g.dy > 25) setMapMode(true);
        else setMapMode((m) => !m);
      },
    })
  ).current;

  // 1) Start: restore saved data, then ask for location permission and get the GPS position.
  // The saved list is shown at once, the fresh data replaces it a moment later.
  useEffect(() => {
    // keep the old position object if the user has not really moved (avoids a needless reload)
    const begin = (c) => setCoords((prev) => (prev && distanceInMeters(prev, c) <= 100 ? prev : c));
    (async () => {
      try {
        const [favRaw, sessionRaw] = await Promise.all([
          AsyncStorage.getItem('favorites'),
          AsyncStorage.getItem('session'),
        ]);
        if (favRaw) setFavorites(JSON.parse(favRaw));
        if (sessionRaw) {
          const s = JSON.parse(sessionRaw);
          if (s.lang === lang) {
            seeded.current = true;
            setCategory(CATEGORIES.find((c) => c.type === s.categoryType) || CATEGORIES[0]);
            setRadius(s.radius);
            setCoords(s.coords);
            setPlaces(s.places.map((p) => ({ ...p, distance: distanceInMeters(s.coords, p.location) })));
          }
        }
      } catch (e) { /* no saved data: start normally */ }
      setFavLoaded(true);

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('errLocPerm');
          return;
        }
        const last = await Location.getLastKnownPositionAsync({ maxAge: 2 * 60 * 1000 });
        if (last) begin(last.coords);
        const fresh = await Location.getCurrentPositionAsync({});
        begin(fresh.coords);
      } catch (e) {
        setError('errLoc');
      }
    })();
  }, []);

  // Save the favorites every time they change
  useEffect(() => {
    if (favLoaded) AsyncStorage.setItem('favorites', JSON.stringify(favorites)).catch(() => {});
  }, [favorites, favLoaded]);

  // Weather (again when the language changes, so the description is translated)
  useEffect(() => {
    if (!coords) return;
    getWeather(coords, lang).then(setWeather).catch(() => setWeather('unavailable'));
  }, [coords, lang]);

  // 2) Load places when the location, category, search, radius or language changes
  useEffect(() => {
    if (!coords) return;
    let active = true;
    const quiet = seeded.current; // restored list is on screen: refresh it without clearing
    seeded.current = false;
    if (!quiet) {
      setLoading(true);
      setPlaces([]);
    }
    setSelected(null);
    setRoute(null);
    setError('');
    setFailed(false);
    const request = query
      ? searchPlaces(query, coords, radius, lang)
      : getNearbyPlaces(category.type, coords, radius, lang);
    request
      .then((list) => {
        if (!active) return;
        const withDistance = list
          .map((p) => ({ ...p, distance: distanceInMeters(coords, p.location) }))
          .filter((p) => p.distance <= radius);
        setPlaces(withDistance);
        if (!withDistance.length) setError('noResults');
        if (!query) {
          // remember this list for the next start of the app
          AsyncStorage.setItem('session', JSON.stringify({
            coords: { latitude: coords.latitude, longitude: coords.longitude },
            categoryType: category.type, radius, lang, places: list,
          })).catch(() => {});
          // load the other categories quietly now, so switching tabs is instant later
          CATEGORIES.filter((c) => c.type !== category.type).forEach((c) =>
            getNearbyPlaces(c.type, coords, radius, lang).catch(() => {})
          );
        }
      })
      .catch((e) => {
        if (!active) return;
        setError(friendlyError(e));
        setFailed(true);
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [coords, category, query, radius, reloadKey, lang]);

  // Favorites as a list (with the distance from the current position)
  const favList = useMemo(
    () => Object.values(favorites).map((p) => ({
      ...p, distance: coords ? distanceInMeters(coords, p.location) : 0,
    })),
    [favorites, coords]
  );

  // Apply the filter and the sorting chosen by the user
  const visiblePlaces = useMemo(() => {
    const source = showFavs ? favList : places;
    const list = onlyOpen ? source.filter((p) => p.currentOpeningHours?.openNow === true) : source;
    return [...list].sort((a, b) =>
      sortBy === 'rating' ? ratingScore(b) - ratingScore(a) : a.distance - b.distance
    );
  }, [places, favList, showFavs, onlyOpen, sortBy]);

  const activeCategory = showFavs ? FAV_CATEGORY : query ? SEARCH_CATEGORY : category;
  const regionFor = (meters) => {
    const delta = (meters / 111000) * 2.8; // roughly fits the whole circle on screen
    return { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: delta, longitudeDelta: delta };
  };

  // Zoom the map when the search radius changes
  useEffect(() => {
    if (coords) mapRef.current?.animateToRegion(regionFor(radius), 500);
  }, [radius]);

  const chooseCategory = (c) => {
    setShowFavs(false);
    setQuery('');
    setSearchInput('');
    setCategory(c);
  };
  const openFavorites = () => {
    setShowFavs(true);
    setSelected(null);
    setRoute(null);
    setQuery('');
    setSearchInput('');
  };
  const submitSearch = () => {
    setShowFavs(false);
    setQuery(searchInput.trim());
  };
  const clearSearch = () => {
    setSearchInput('');
    setQuery('');
  };

  // Add or remove a place from the favorites
  const toggleFavorite = useCallback((place) => {
    setFavorites((prev) => {
      const next = { ...prev };
      if (next[place.id]) delete next[place.id];
      else {
        const { distance, ...rest } = place;
        next[place.id] = rest;
      }
      return next;
    });
  }, []);

  // Draw a walking or driving route to the selected place on our own map
  const showRoute = (mode) => {
    setRouteLoading(true);
    setRouteError('');
    getRoute(coords, selected.location, mode)
      .then((r) => {
        setRoute({ ...r, mode });
        mapRef.current?.fitToCoordinates(r.points, {
          edgePadding: { top: 50, right: 40, bottom: 60, left: 40 },
          animated: true,
        });
      })
      .catch((e) => setRouteError(friendlyError(e)))
      .finally(() => setRouteLoading(false));
  };

  // Select a place (from a pin or from the list) and move the map to it
  const selectPlace = useCallback((place) => {
    setMapMode(false);
    setRoute(null);
    setRouteError('');
    setSelected(place);
    mapRef.current?.animateToRegion(
      { ...place.location, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      400
    );
  }, []);

  // Read the GPS again and move the map back to the user
  const goToMyLocation = async () => {
    try {
      const { coords: now } = await Location.getCurrentPositionAsync({});
      if (!coords || distanceInMeters(coords, now) > 50) {
        // the user has moved: update the position (places and weather reload by themselves)
        const delta = (radius / 111000) * 2.8;
        setCoords(now);
        mapRef.current?.animateToRegion(
          { latitude: now.latitude, longitude: now.longitude, latitudeDelta: delta, longitudeDelta: delta },
          400
        );
      } else {
        mapRef.current?.animateToRegion(regionFor(radius), 400);
      }
    } catch (e) {
      setError('errLoc');
    }
  };

  // Zoom the map in (+1) or out (-1)
  const zoomMap = async (step) => {
    const camera = await mapRef.current?.getCamera();
    if (!camera) return;
    mapRef.current.animateCamera({ ...camera, zoom: camera.zoom + step }, { duration: 250 });
  };

  // Open directions in Google Maps
  const openDirections = () => {
    const { latitude, longitude } = selected.location;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`);
  };

  const renderItem = useCallback(
    ({ item }) => (
      <PlaceRow item={item} icon={activeCategory.icon} isFavorite={!!favorites[item.id]} onPress={selectPlace} />
    ),
    [activeCategory.icon, favorites, selectPlace]
  );

  const tipKey = weatherTipKey(weather);
  const favCount = Object.keys(favorites).length;
  const emptyKey = showFavs ? 'noFavorites' : places.length ? 'noMatch' : '';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <View style={[styles.mapArea, mapMode && styles.mapAreaBig]}>
          {coords ? (
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFill}
              customMapStyle={MAP_STYLE}
              showsUserLocation
              toolbarEnabled={false}
              mapPadding={{ top: 150, right: 0, bottom: 0, left: 0 }}
              initialRegion={regionFor(radius)}
            >
              <Circle
                center={coords}
                radius={radius}
                strokeColor="rgba(15,123,85,0.7)"
                fillColor="rgba(15,123,85,0.08)"
              />
              {route && <Polyline coordinates={route.points} strokeWidth={5} strokeColor="#1a73e8" />}
              {visiblePlaces.map((p) => (
                <PlaceMarker
                  key={`${activeCategory.type}-${p.id}`}
                  place={p}
                  category={activeCategory}
                  isSelected={selected?.id === p.id}
                  onPress={selectPlace}
                />
              ))}
            </MapView>
          ) : null}

          {/* Controls floating on top of the map */}
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.searchRow}>
              <View style={styles.searchBar}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder={t('searchPlaceholder')}
                  value={searchInput}
                  onChangeText={setSearchInput}
                  onSubmitEditing={submitSearch}
                  returnKeyType="search"
                />
                {(!!searchInput || !!query) && (
                  <Pressable onPress={clearSearch}><Text style={styles.searchIcon}>✕</Text></Pressable>
                )}
              </View>
              <Pressable style={styles.pill} onPress={() => setLang(lang === 'en' ? 'tr' : 'en')}>
                <Text style={styles.pillText}>🌐 {lang.toUpperCase()}</Text>
              </Pressable>
            </View>

            <WeatherBar weather={weather} />

            <View style={styles.tabs}>
              {CATEGORIES.map((c) => {
                const active = !showFavs && !query && c.type === category.type;
                return (
                  <Pressable
                    key={c.type}
                    onPress={() => chooseCategory(c)}
                    style={({ pressed }) => [styles.tab, active && { backgroundColor: c.color }, pressed && styles.pressed]}
                  >
                    <Text numberOfLines={1} style={[styles.tabText, active && styles.white]}>
                      {c.icon} {t(c.labelKey)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.zoomBox}>
            <Pressable style={({ pressed }) => [styles.zoomButton, pressed && styles.pressed]} onPress={() => zoomMap(1)}>
              <Text style={styles.zoomText}>+</Text>
            </Pressable>
            <View style={styles.zoomDivider} />
            <Pressable style={({ pressed }) => [styles.zoomButton, pressed && styles.pressed]} onPress={() => zoomMap(-1)}>
              <Text style={styles.zoomText}>−</Text>
            </Pressable>
          </View>
          <Pressable style={styles.locateButton} onPress={goToMyLocation}>
            <Text style={styles.locateText}>◎</Text>
          </Pressable>
        </View>

        <View style={[styles.sheet, mapMode && styles.sheetSmall]}>
          <View style={styles.handleArea} {...handlePan.panHandlers}>
            <View style={styles.handle} />
          </View>
          {loading && !showFavs ? (
            <SkeletonList />
          ) : selected ? (
            <PlaceCard
              key={selected.id}
              place={selected}
              category={activeCategory}
              route={route}
              routeLoading={routeLoading}
              routeError={routeError}
              isFavorite={!!favorites[selected.id]}
              onToggleFavorite={toggleFavorite}
              onRoute={showRoute}
              onDirections={openDirections}
              onBack={() => { setSelected(null); setRoute(null); }}
            />
          ) : (
            <>
              <View style={styles.controlRow}>
                <SortPicker value={sortBy} onChange={setSortBy} />
                <Chip label={t('openNowChip')} active={onlyOpen} onPress={() => setOnlyOpen(!onlyOpen)} />
                <Chip
                  label={`❤️ ${favCount}`}
                  active={showFavs}
                  onPress={() => (showFavs ? chooseCategory(category) : openFavorites())}
                />
              </View>
              <View style={styles.controlRow}>
                <RadiusPicker value={radius} onChange={setRadius} />
                {!!tipKey && <Text style={styles.tipPill} numberOfLines={1}>{t(tipKey)}</Text>}
              </View>
              {!showFavs && !!error && <Text style={styles.status}>{t(error)}</Text>}
              {!showFavs && failed && (
                <Pressable
                  style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
                  onPress={() => setReloadKey(reloadKey + 1)}
                >
                  <Text style={styles.white}>{t('tryAgain')}</Text>
                </Pressable>
              )}
              <FlatList
                data={visiblePlaces}
                keyExtractor={(p) => p.id}
                ListEmptyComponent={emptyKey ? <Text style={styles.status}>{t(emptyKey)}</Text> : null}
                renderItem={renderItem}
                initialNumToRender={6}
                maxToRenderPerBatch={6}
                windowSize={5}
              />
            </>
          )}
        </View>
      </SafeAreaView>
      {showIntro && <Intro onDone={() => setShowIntro(false)} />}
    </SafeAreaProvider>
  );
}

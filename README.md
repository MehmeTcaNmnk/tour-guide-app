# Tour Guide

A location-based mobile app that shows nearby **attractions, hotels and restaurants** on a map, using the phone's GPS. Users can read details about each place, hear them read aloud, see a route on the map and open directions in Google Maps. Current weather is shown with a short suggestion.

Built with **React Native (Expo)**, the **Google Maps Platform** and the **OpenWeather API**.

## Features

- GPS location, with the last known position used first so the app starts quickly
- Three categories (attractions, hotels, restaurants) and free text search
- Search radius (1 / 3 / 5 km), "Open now" filter, sorting by distance or rating
- Rating sort that takes the number of reviews into account
- Map with custom pins, search radius circle, zoom and "my location" buttons
- Place details: photo, rating, review count, open/closed, distance, address, description
- Call, website, read aloud (text to speech) and share-ready Google Maps directions
- Walking and driving routes drawn on the map (Google Routes API)
- Favorites, saved on the phone
- Turkish and English
- Weather bar with a suggestion (OpenWeather)
- Last results are saved on the phone and shown instantly at the next start
- Results are cached for 5 minutes, other categories are loaded in the background
- Friendly error messages and a "Try again" button

## Tools and technologies

| Area | Used |
|---|---|
| Language | JavaScript (ES6+), JSX |
| Framework | React Native with Expo |
| Maps and places | Google Maps Platform: Places API (New), Routes API, `react-native-maps` |
| Weather | OpenWeather API |
| Device features | `expo-location`, `expo-speech`, `@react-native-async-storage/async-storage` |
| Development | Visual Studio Code, Node.js, Android Studio (Android Emulator), Git and GitHub |

## Project structure

```
TourGuide/
├── App.js                  Starts the app and provides the chosen language
├── screens/
│   └── MainScreen.js       Main screen: state, data loading and layout
├── components/             Small reusable parts (place card, pins, list row, buttons...)
├── utils/                  Helper functions (distance, formatting, rating score)
├── services.js             API requests: Google Places, Google Routes, OpenWeather
├── languages.js            English and Turkish texts
├── constants.js            Categories, colors and the map style
├── styles.js               All styles
├── config.example.js       Template for the API keys
└── assets/                 App icon and splash images
```

## How to run

1. Install [Node.js](https://nodejs.org) (LTS) and, for testing, either Android Studio with an emulator or the **Expo Go** app on a phone.
2. Install the dependencies:
   ```
   npm install
   ```
3. Create your API keys:
   - **Google Cloud:** create a project, enable **Places API (New)** and **Routes API**, and create an API key. A billing account is required by Google.
   - **OpenWeather:** create a free account and copy the API key.
4. Copy `config.example.js` to `config.js` and paste your keys:
   ```js
   export const GOOGLE_KEY = 'YOUR_GOOGLE_API_KEY';
   export const WEATHER_KEY = 'YOUR_OPENWEATHER_API_KEY';
   ```
   `config.js` is in `.gitignore`, so the keys are never uploaded.
5. Start the app:
   ```
   npx expo start
   ```
   Press `a` to open it in the Android emulator, or scan the QR code with Expo Go.
6. In the emulator, set a location first: **Extended controls (⋯) > Location > Set location**.

## Notes

- In Expo Go the app icon and the system splash screen are Expo Go's own. The icon and splash images in `assets/` appear in a built app. The welcome animation inside the app works everywhere.
- The custom map style works on Android (Google Maps). On iPhone, Expo Go uses Apple Maps.
- Google data (places, photos, routes) is billed per request after the free monthly limit. A small project normally stays inside it.

## Possible future work

- Dark theme
- Audio tours that start by themselves when the user gets near a place
- Trip planner and shared plans
- User reviews inside the app
- Offline maps

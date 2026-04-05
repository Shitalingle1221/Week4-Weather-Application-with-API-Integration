/**
 * Configuration for Weather App
 * Simplified configuration for core features
 */

// API Configuration
const API_CONFIG = {
    baseUrl: 'https://api.openweathermap.org/data/2.5',
    geoUrl: 'https://api.openweathermap.org/geo/1.0',
    apiKey: '0bfcdc209e5409f7b3c15ebeb1cd9871',
    endpoints: {
        current: '/weather',
        forecast: '/forecast',
        geocoding: '/direct'
    }
};

// App Settings
const APP_SETTINGS = {
    name: 'Weather App',
    version: '1.0.0',
    defaultCity: 'New York',
    defaultCountry: 'US',
    refreshInterval: 600000, // 10 minutes
    maxFavorites: 10,
    maxSearchResults: 5
};

// Temperature Units
const TEMPERATURE_UNITS = {
    celsius: {
        symbol: '°C',
        toFahrenheit: (c) => Math.round((c * 9/5) + 32),
        fromFahrenheit: (f) => Math.round((f - 32) * 5/9)
    },
    fahrenheit: {
        symbol: '°F',
        toCelsius: (f) => Math.round((f - 32) * 5/9),
        fromCelsius: (c) => Math.round((c * 9/5) + 32)
    }
};

// Wind Speed Units
const WIND_UNITS = {
    kmh: { symbol: 'km/h', factor: 3.6 },
    mph: { symbol: 'mph', factor: 2.237 },
    ms: { symbol: 'm/s', factor: 1 }
};

// Weather Icons Mapping
const WEATHER_ICONS = {
    '01d': '☀️', // clear sky day
    '01n': '🌙', // clear sky night
    '02d': '⛅', // few clouds day
    '02n': '☁️', // few clouds night
    '03d': '☁️', // scattered clouds
    '03n': '☁️',
    '04d': '☁️', // broken clouds
    '04n': '☁️',
    '09d': '🌧️', // shower rain
    '09n': '🌧️',
    '10d': '🌧️', // rain
    '10n': '🌧️',
    '11d': '⛈️', // thunderstorm
    '11n': '⛈️',
    '13d': '❄️', // snow
    '13n': '❄️',
    '50d': '🌫️', // mist
    '50n': '🌫️'
};

// Error Messages
const ERROR_MESSAGES = {
    network: 'Network error. Please check your internet connection.',
    location: 'Unable to get your location. Please enable location services.',
    apiKey: 'API key is missing. Please check your configuration.',
    notFound: 'City not found. Please try a different search.',
    geolocation: 'Geolocation is not supported by your browser.',
    timeout: 'Request timed out. Please try again.',
    unknown: 'An unknown error occurred. Please try again.'
};

// Success Messages
const SUCCESS_MESSAGES = {
    locationFound: 'Location found successfully.',
    dataUpdated: 'Weather data updated.',
    favoriteAdded: 'City added to favorites.',
    favoriteRemoved: 'City removed from favorites.'
};

// Cache Keys
const CACHE_KEYS = {
    weatherData: 'weather_data',
    forecastData: 'forecast_data',
    favorites: 'favorite_cities',
    recentSearches: 'recent_searches',
    settings: 'user_settings'
};

// Cache Duration (milliseconds)
const CACHE_DURATION = {
    weatherData: 600000,    // 10 minutes
    forecastData: 3600000,  // 1 hour
    favorites: -1,         // never expires
    settings: -1           // never expires
};

// Export configuration
window.CONFIG = {
    API_CONFIG,
    APP_SETTINGS,
    TEMPERATURE_UNITS,
    WIND_UNITS,
    WEATHER_ICONS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    CACHE_KEYS,
    CACHE_DURATION
};
const CONFIG = {
  API_KEY: "0bfcdc209e5409f7b3c15ebeb1cd9871", // ✅ directly paste key
  BASE_URL: "https://api.openweathermap.org/data/2.5",
  GEO_URL: "https://api.openweathermap.org/geo/1.0",
  UNITS: "metric"
};
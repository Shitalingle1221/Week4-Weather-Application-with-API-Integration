/**
 * Storage Management for Weather App
 * Handles localStorage, sessionStorage, and caching operations
 */

class StorageManager {
    constructor() {
        this.config = window.APP_CONFIG?.cache || {};
        this.isSupported = this.checkSupport();
        this.prefix = 'weather_app_';
    }

    /**
     * Check if localStorage is supported
     */
    checkSupport() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('localStorage is not supported:', e);
            return false;
        }
    }

    /**
     * Set item in localStorage with expiration
     */
    setItem(key, value, expiration = null) {
        if (!this.isSupported) return false;

        try {
            const item = {
                value: value,
                timestamp: Date.now(),
                expiration: expiration || this.config.expiration[key] || -1
            };

            localStorage.setItem(this.prefix + key, JSON.stringify(item));
            return true;
        } catch (e) {
            console.error('Error setting localStorage item:', e);
            return false;
        }
    }

    /**
     * Get item from localStorage with expiration check
     */
    getItem(key, defaultValue = null) {
        if (!this.isSupported) return defaultValue;

        try {
            const item = localStorage.getItem(this.prefix + key);
            if (!item) return defaultValue;

            const parsed = JSON.parse(item);
            
            // Check expiration
            if (parsed.expiration > 0 && Date.now() > parsed.expiration) {
                this.removeItem(key);
                return defaultValue;
            }

            return parsed.value;
        } catch (e) {
            console.error('Error getting localStorage item:', e);
            return defaultValue;
        }
    }

    /**
     * Remove item from localStorage
     */
    removeItem(key) {
        if (!this.isSupported) return false;

        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (e) {
            console.error('Error removing localStorage item:', e);
            return false;
        }
    }

    /**
     * Clear all localStorage items with our prefix
     */
    clear() {
        if (!this.isSupported) return false;

        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (e) {
            console.error('Error clearing localStorage:', e);
            return false;
        }
    }

    /**
     * Get all keys with our prefix
     */
    getKeys() {
        if (!this.isSupported) return [];

        try {
            const keys = Object.keys(localStorage);
            return keys
                .filter(key => key.startsWith(this.prefix))
                .map(key => key.replace(this.prefix, ''));
        } catch (e) {
            console.error('Error getting localStorage keys:', e);
            return [];
        }
    }

    /**
     * Check if item exists and is not expired
     */
    hasItem(key) {
        return this.getItem(key) !== null;
    }

    /**
     * Get storage size in bytes
     */
    getStorageSize() {
        if (!this.isSupported) return 0;

        try {
            let total = 0;
            const keys = Object.keys(localStorage);
            
            for (let key of keys) {
                if (key.startsWith(this.prefix)) {
                    const value = localStorage.getItem(key);
                    total += key.length + value.length;
                }
            }
            
            return total;
        } catch (e) {
            console.error('Error calculating storage size:', e);
            return 0;
        }
    }

    /**
     * Get storage quota information
     */
    getStorageQuota() {
        if (!this.isSupported) return { used: 0, total: 0, percentage: 0 };

        try {
            const used = this.getStorageSize();
            // localStorage typically has 5-10MB limit
            const total = 5 * 1024 * 1024; // 5MB
            const percentage = (used / total) * 100;

            return { used, total, percentage };
        } catch (e) {
            console.error('Error getting storage quota:', e);
            return { used: 0, total: 0, percentage: 0 };
        }
    }
}

class CacheManager {
    constructor() {
        this.storage = new StorageManager();
        this.config = window.APP_CONFIG?.cache || {};
    }

    /**
     * Cache weather data
     */
    cacheWeatherData(data, locationKey) {
        const key = `${this.config.keys.weatherData}_${locationKey}`;
        const expiration = this.config.expiration.weatherData;
        return this.storage.setItem(key, data, Date.now() + expiration);
    }

    /**
     * Get cached weather data
     */
    getCachedWeatherData(locationKey) {
        const key = `${this.config.keys.weatherData}_${locationKey}`;
        return this.storage.getItem(key);
    }

    /**
     * Cache forecast data
     */
    cacheForecastData(data, locationKey) {
        const key = `${this.config.keys.forecastData}_${locationKey}`;
        const expiration = this.config.expiration.forecastData;
        return this.storage.setItem(key, data, Date.now() + expiration);
    }

    /**
     * Get cached forecast data
     */
    getCachedForecastData(locationKey) {
        const key = `${this.config.keys.forecastData}_${locationKey}`;
        return this.storage.getItem(key);
    }

    /**
     * Cache location data
     */
    cacheLocationData(data, locationKey) {
        const key = `${this.config.keys.locationData}_${locationKey}`;
        const expiration = this.config.expiration.locationData;
        return this.storage.setItem(key, data, Date.now() + expiration);
    }

    /**
     * Get cached location data
     */
    getCachedLocationData(locationKey) {
        const key = `${this.config.keys.locationData}_${locationKey}`;
        return this.storage.getItem(key);
    }

    /**
     * Clear cache for specific location
     */
    clearLocationCache(locationKey) {
        const weatherKey = `${this.config.keys.weatherData}_${locationKey}`;
        const forecastKey = `${this.config.keys.forecastData}_${locationKey}`;
        const locationKeyFull = `${this.config.keys.locationData}_${locationKey}`;
        
        this.storage.removeItem(weatherKey);
        this.storage.removeItem(forecastKey);
        this.storage.removeItem(locationKeyFull);
    }

    /**
     * Clear all cached data
     */
    clearAllCache() {
        const keys = this.storage.getKeys();
        keys.forEach(key => {
            if (key.includes('weather_data') || key.includes('forecast_data') || key.includes('location_data')) {
                this.storage.removeItem(key);
            }
        });
    }

    /**
     * Clean expired cache items
     */
    cleanExpiredCache() {
        const keys = this.storage.getKeys();
        let cleaned = 0;

        keys.forEach(key => {
            const item = this.storage.getItem(key);
            if (item === null) {
                cleaned++;
            }
        });

        return cleaned;
    }
}

class SettingsManager {
    constructor() {
        this.storage = new StorageManager();
        this.config = window.APP_CONFIG || {};
        this.defaults = this.config.defaults || {};
        this.currentSettings = this.loadSettings();
    }

    /**
     * Load user settings from storage
     */
    loadSettings() {
        return this.storage.getItem(this.config.cache?.keys?.userSettings, this.defaults);
    }

    /**
     * Save user settings to storage
     */
    saveSettings(settings) {
        this.currentSettings = { ...this.currentSettings, ...settings };
        return this.storage.setItem(this.config.cache?.keys?.userSettings, this.currentSettings);
    }

    /**
     * Get specific setting
     */
    getSetting(key, defaultValue = null) {
        return this.currentSettings[key] ?? defaultValue ?? this.defaults[key];
    }

    /**
     * Set specific setting
     */
    setSetting(key, value) {
        return this.saveSettings({ [key]: value });
    }

    /**
     * Get temperature unit
     */
    getTemperatureUnit() {
        return this.getSetting('temperatureUnit', 'celsius');
    }

    /**
     * Set temperature unit
     */
    setTemperatureUnit(unit) {
        return this.setSetting('temperatureUnit', unit);
    }

    /**
     * Get wind speed unit
     */
    getWindSpeedUnit() {
        return this.getSetting('windSpeedUnit', 'mph');
    }

    /**
     * Set wind speed unit
     */
    setWindSpeedUnit(unit) {
        return this.setSetting('windSpeedUnit', unit);
    }

    /**
     * Get theme
     */
    getTheme() {
        return this.getSetting('theme', 'auto');
    }

    /**
     * Set theme
     */
    setTheme(theme) {
        return this.setSetting('theme', theme);
    }

    /**
     * Get auto refresh setting
     */
    getAutoRefresh() {
        return this.getSetting('autoRefresh', false);
    }

    /**
     * Set auto refresh setting
     */
    setAutoRefresh(enabled) {
        return this.setSetting('autoRefresh', enabled);
    }

    /**
     * Get weather alerts setting
     */
    getWeatherAlerts() {
        return this.getSetting('weatherAlerts', true);
    }

    /**
     * Set weather alerts setting
     */
    setWeatherAlerts(enabled) {
        return this.setSetting('weatherAlerts', enabled);
    }

    /**
     * Reset settings to defaults
     */
    resetSettings() {
        this.currentSettings = { ...this.defaults };
        return this.storage.setItem(this.config.cache?.keys?.userSettings, this.defaults);
    }

    /**
     * Export settings
     */
    exportSettings() {
        return JSON.stringify(this.currentSettings, null, 2);
    }

    /**
     * Import settings
     */
    importSettings(settingsJson) {
        try {
            const settings = JSON.parse(settingsJson);
            return this.saveSettings(settings);
        } catch (e) {
            console.error('Error importing settings:', e);
            return false;
        }
    }
}

class SearchHistoryManager {
    constructor() {
        this.storage = new StorageManager();
        this.config = window.APP_CONFIG?.ui || {};
        this.maxRecentSearches = this.config.maxRecentSearches || 5;
    }

    /**
     * Add search to history
     */
    addSearch(searchTerm, locationData) {
        const history = this.getSearchHistory();
        const searchItem = {
            term: searchTerm,
            location: locationData,
            timestamp: Date.now()
        };

        // Remove existing search with same term
        const filteredHistory = history.filter(item => item.term !== searchTerm);
        
        // Add new search to beginning
        filteredHistory.unshift(searchItem);
        
        // Keep only maxRecentSearches
        const limitedHistory = filteredHistory.slice(0, this.maxRecentSearches);

        return this.storage.setItem('recent_searches', limitedHistory);
    }

    /**
     * Get search history
     */
    getSearchHistory() {
        return this.storage.getItem('recent_searches', []);
    }

    /**
     * Clear search history
     */
    clearSearchHistory() {
        return this.storage.removeItem('recent_searches');
    }

    /**
     * Get recent search suggestions
     */
    getRecentSearchSuggestions(query = '') {
        const history = this.getSearchHistory();
        
        if (!query) {
            return history.slice(0, 3).map(item => item.term);
        }

        return history
            .filter(item => item.term.toLowerCase().includes(query.toLowerCase()))
            .slice(0, 3)
            .map(item => item.term);
    }
}

class FavoritesManager {
    constructor() {
        this.storage = new StorageManager();
        this.config = window.APP_CONFIG?.cache || {};
    }

    /**
     * Add location to favorites
     */
    addFavorite(location) {
        const favorites = this.getFavorites();
        
        // Check if already exists
        if (favorites.some(fav => fav.id === location.id)) {
            return false;
        }

        favorites.push({
            id: location.id || `${location.lat}_${location.lon}`,
            name: location.name,
            country: location.country,
            lat: location.lat,
            lon: location.lon,
            addedAt: Date.now()
        });

        return this.storage.setItem(this.config.keys?.favorites || 'favorites', favorites);
    }

    /**
     * Remove location from favorites
     */
    removeFavorite(locationId) {
        const favorites = this.getFavorites();
        const filteredFavorites = favorites.filter(fav => fav.id !== locationId);
        
        return this.storage.setItem(this.config.keys?.favorites || 'favorites', filteredFavorites);
    }

    /**
     * Get all favorites
     */
    getFavorites() {
        return this.storage.getItem(this.config.keys?.favorites || 'favorites', []);
    }

    /**
     * Check if location is in favorites
     */
    isFavorite(locationId) {
        const favorites = this.getFavorites();
        return favorites.some(fav => fav.id === locationId);
    }

    /**
     * Toggle favorite status
     */
    toggleFavorite(location) {
        const locationId = location.id || `${location.lat}_${location.lon}`;
        
        if (this.isFavorite(locationId)) {
            return this.removeFavorite(locationId);
        } else {
            return this.addFavorite(location);
        }
    }

    /**
     * Get favorite by ID
     */
    getFavorite(locationId) {
        const favorites = this.getFavorites();
        return favorites.find(fav => fav.id === locationId);
    }

    /**
     * Reorder favorites
     */
    reorderFavorites(newOrder) {
        const favorites = this.getFavorites();
        const reorderedFavorites = newOrder.map(id => 
            favorites.find(fav => fav.id === id)
        ).filter(Boolean);

        return this.storage.setItem(this.config.keys?.favorites || 'favorites', reorderedFavorites);
    }
}

// Export all storage managers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        StorageManager,
        CacheManager,
        SettingsManager,
        SearchHistoryManager,
        FavoritesManager
    };
} else {
    window.StorageManager = StorageManager;
    window.CacheManager = CacheManager;
    window.SettingsManager = SettingsManager;
    window.SearchHistoryManager = SearchHistoryManager;
    window.FavoritesManager = FavoritesManager;
}

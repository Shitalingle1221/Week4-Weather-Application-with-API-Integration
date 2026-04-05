/**
 * UI Management for Weather App - Simplified Version
 * Handles DOM manipulation and user interactions
 */

class UIManager {
    constructor() {
        this.elements = this.getElements();
        this.currentWeatherData = null;
        this.currentForecastData = null;
        this.temperatureUnit = 'celsius';
        this.searchTimeout = null;
        
        this.init();
    }

    /**
     * Initialize UI components
     */
    init() {
        this.bindEvents();
        this.loadSettings();
        this.hideLoadingScreen();
    }

    /**
     * Get DOM elements
     */
    getElements() {
        const elements = {};
        
        // Header elements
        elements.unitToggle = document.getElementById('unit-toggle');
        elements.locationBtn = document.getElementById('location-btn');
        
        // Search elements
        elements.searchInput = document.getElementById('city-search');
        elements.searchBtn = document.getElementById('search-btn');
        elements.searchSuggestions = document.getElementById('search-suggestions');
        elements.suggestionsList = elements.searchSuggestions?.querySelector('.suggestions-list');
        
        // Weather display elements
        elements.weatherDisplay = document.getElementById('weather-display');
        elements.cityName = document.getElementById('city-name');
        elements.lastUpdated = document.getElementById('last-updated');
        elements.weatherIcon = document.getElementById('weather-icon');
        elements.temperature = document.getElementById('temperature');
        elements.feelsLike = document.getElementById('feels-like');
        elements.conditions = document.getElementById('conditions');
        elements.humidity = document.getElementById('humidity');
        elements.wind = document.getElementById('wind');
        elements.pressure = document.getElementById('pressure');
        
        // Forecast elements
        elements.forecastContainer = document.getElementById('forecast-container');
        
        // Favorites elements
        elements.addFavorite = document.getElementById('add-favorite');
        elements.favoritesList = document.getElementById('favorites-list');
        
        // Error elements
        elements.errorMessage = document.getElementById('error-message');
        elements.errorText = document.getElementById('error-text');
        elements.retryBtn = document.getElementById('retry-btn');
        
        // Loading screen
        elements.loadingScreen = document.getElementById('loading-screen');
        
        return elements;
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Search events
        this.elements.searchInput?.addEventListener('input', (e) => this.handleSearchInput(e));
        this.elements.searchBtn?.addEventListener('click', () => this.handleSearch());
        this.elements.searchInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        // Unit toggle
        this.elements.unitToggle?.addEventListener('click', () => this.toggleTemperatureUnit());

        // Location button
        this.elements.locationBtn?.addEventListener('click', () => this.getCurrentLocation());

        // Favorites
        this.elements.addFavorite?.addEventListener('click', () => this.addCurrentToFavorites());

        // Error handling
        this.elements.retryBtn?.addEventListener('click', () => this.retryLastRequest());

        // Hide search suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSearchSuggestions();
            }
        });
    }

    /**
     * Handle search input with debouncing
     */
    handleSearchInput(e) {
        const query = e.target.value.trim();
        
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }

        if (query.length < 2) {
            this.hideSearchSuggestions();
            return;
        }

        this.searchTimeout = setTimeout(() => {
            this.showSearchSuggestions();
            this.updateSearchSuggestions(query);
        }, 300);
    }

    /**
     * Handle search
     */
    async handleSearch() {
        const query = this.elements.searchInput.value.trim();
        
        if (!query) {
            this.showError('Please enter a city name');
            return;
        }

        this.hideSearchSuggestions();
        this.showLoading();
        
        try {
            const weatherData = await window.weatherService.getCurrentWeather(query);
            const forecastData = await window.weatherService.getForecast(query);
            
            this.updateWeatherDisplay(weatherData, forecastData);
            this.addRecentSearch(query);
            this.hideError();
            
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Update search suggestions
     */
    async updateSearchSuggestions(query) {
        try {
            const suggestions = await window.weatherService.searchCities(query);
            this.displaySearchSuggestions(suggestions);
        } catch (error) {
            console.error('Error getting search suggestions:', error);
        }
    }

    /**
     * Display search suggestions
     */
    displaySearchSuggestions(cities = []) {
        if (!this.elements.suggestionsList) return;

        this.elements.suggestionsList.innerHTML = '';

        cities.forEach(city => {
            const item = document.createElement('li');
            item.className = 'suggestion-item';
            item.textContent = city.displayName;
            item.addEventListener('click', () => {
                this.elements.searchInput.value = city.displayName;
                this.handleSearch();
                this.hideSearchSuggestions();
            });
            this.elements.suggestionsList.appendChild(item);
        });

        this.showSearchSuggestions();
    }

    /**
     * Show/hide search suggestions
     */
    showSearchSuggestions() {
        if (this.elements.searchSuggestions) {
            this.elements.searchSuggestions.classList.remove('hidden');
        }
    }

    hideSearchSuggestions() {
        if (this.elements.searchSuggestions) {
            this.elements.searchSuggestions.classList.add('hidden');
        }
    }

    /**
     * Get current location
     */
    async getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by your browser');
            return;
        }

        this.showLoading();
        
        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    timeout: 10000,
                    enableHighAccuracy: true
                });
            });

            const { latitude, longitude } = position.coords;
            
            const weatherData = await window.weatherService.getCurrentWeatherByCoords(latitude, longitude);
            const forecastData = await window.weatherService.getForecastByCoords(latitude, longitude);
            
            this.updateWeatherDisplay(weatherData, forecastData);
            this.hideError();
            
        } catch (error) {
            let errorMessage = 'Unable to get your location';
            
            switch (error.code) {
                case 1:
                    errorMessage = 'Location permission denied. Please enable location access.';
                    break;
                case 2:
                    errorMessage = 'Location unavailable. Please try again.';
                    break;
                case 3:
                    errorMessage = 'Location request timed out. Please try again.';
                    break;
            }
            
            this.showError(errorMessage);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Update weather display
     */
    updateWeatherDisplay(weatherData, forecastData) {
        this.currentWeatherData = weatherData;
        this.currentForecastData = forecastData;

        // Update current weather
        this.updateCurrentWeather(weatherData);
        
        // Update forecast
        this.updateForecast(forecastData);
        
        // Update favorites
        this.updateFavorites();
        
        // Show weather display
        this.elements.weatherDisplay?.classList.remove('hidden');
        
        // Apply animations
        this.animateWeatherDisplay();
    }

    /**
     * Update current weather
     */
    updateCurrentWeather(data) {
        const { location, current } = data;
        
        // Update location info
        this.setText(this.elements.cityName, `${location.name}, ${location.country}`);
        this.setText(this.elements.lastUpdated, `Last updated: ${new Date().toLocaleTimeString()}`);
        
        // Update weather icon
        const icon = window.weatherService.getWeatherIcon(current.icon);
        this.setText(this.elements.weatherIcon, icon);
        
        // Update temperature
        const temp = this.convertTemperature(current.temperature);
        const feelsLike = this.convertTemperature(current.feelsLike);
        this.setText(this.elements.temperature, `${temp}°`);
        this.setText(this.elements.feelsLike, `Feels like: ${feelsLike}°`);
        
        // Update details
        this.setText(this.elements.conditions, current.description);
        this.setText(this.elements.humidity, `${current.humidity}%`);
        this.setText(this.elements.wind, `${this.convertWindSpeed(current.windSpeed)} km/h`);
        this.setText(this.elements.pressure, `${current.pressure} hPa`);
    }

    /**
     * Update forecast display
     */
    updateForecast(data) {
        if (!this.elements.forecastContainer) return;
        
        this.elements.forecastContainer.innerHTML = '';
        
        data.daily.forEach(day => {
            const dayElement = this.createForecastElement(day);
            this.elements.forecastContainer.appendChild(dayElement);
        });
    }

    /**
     * Create forecast element
     */
    createForecastElement(day) {
        const element = document.createElement('div');
        element.className = 'forecast-item';
        
        const dayName = day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const high = this.convertTemperature(day.high);
        const low = this.convertTemperature(day.low);
        const icon = window.weatherService.getWeatherIcon(day.icon);
        
        element.innerHTML = `
            <div class="forecast-date">${dayName}</div>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temps">
                <span class="forecast-high">${high}°</span>
                <span class="forecast-low">${low}°</span>
            </div>
            <div class="forecast-desc">${day.description}</div>
        `;
        
        return element;
    }

    /**
     * Toggle temperature unit
     */
    toggleTemperatureUnit() {
        this.temperatureUnit = this.temperatureUnit === 'celsius' ? 'fahrenheit' : 'celsius';
        this.saveSettings();
        
        // Update button text
        if (this.elements.unitToggle) {
            this.elements.unitToggle.textContent = this.temperatureUnit === 'celsius' ? '°C/°F' : '°F/°C';
        }
        
        // Refresh display if weather data is available
        if (this.currentWeatherData) {
            this.updateCurrentWeather(this.currentWeatherData);
        }
        
        if (this.currentForecastData) {
            this.updateForecast(this.currentForecastData);
        }
    }

    /**
     * Add current location to favorites
     */
    addCurrentToFavorites() {
        if (!this.currentWeatherData) return;
        
        const location = {
            name: this.currentWeatherData.location.name,
            country: this.currentWeatherData.location.country,
            lat: this.currentWeatherData.location.lat,
            lon: this.currentWeatherData.location.lon
        };
        
        const favorites = this.getFavorites();
        
        // Check if already exists
        const exists = favorites.some(fav => 
            fav.name === location.name && fav.country === location.country
        );
        
        if (exists) {
            this.showError('City already in favorites');
            return;
        }
        
        if (favorites.length >= 10) {
            this.showError('Maximum 10 favorite cities allowed');
            return;
        }
        
        favorites.push(location);
        this.saveFavorites(favorites);
        this.updateFavorites();
        this.hideError();
    }

    /**
     * Update favorites display
     */
    updateFavorites() {
        if (!this.elements.favoritesList) return;
        
        const favorites = this.getFavorites();
        this.elements.favoritesList.innerHTML = '';
        
        if (favorites.length === 0) {
            this.elements.favoritesList.innerHTML = '<p class="no-favorites">No favorite cities yet</p>';
            return;
        }
        
        favorites.forEach((favorite, index) => {
            const item = document.createElement('div');
            item.className = 'favorite-item';
            item.innerHTML = `
                <span class="favorite-name">${favorite.name}, ${favorite.country}</span>
                <button class="favorite-remove" data-index="${index}">✕</button>
            `;
            
            item.querySelector('.favorite-name').addEventListener('click', () => {
                this.loadFavorite(favorite);
            });
            
            item.querySelector('.favorite-remove').addEventListener('click', () => {
                this.removeFavorite(index);
            });
            
            this.elements.favoritesList.appendChild(item);
        });
    }

    /**
     * Load favorite city weather
     */
    async loadFavorite(favorite) {
        this.showLoading();
        
        try {
            const weatherData = await window.weatherService.getCurrentWeatherByCoords(favorite.lat, favorite.lon);
            const forecastData = await window.weatherService.getForecastByCoords(favorite.lat, favorite.lon);
            
            this.updateWeatherDisplay(weatherData, forecastData);
            this.hideError();
            
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Remove favorite
     */
    removeFavorite(index) {
        const favorites = this.getFavorites();
        favorites.splice(index, 1);
        this.saveFavorites(favorites);
        this.updateFavorites();
    }

    /**
     * Get favorites from localStorage
     */
    getFavorites() {
        try {
            const stored = localStorage.getItem('favorite_cities');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            return [];
        }
    }

    /**
     * Save favorites to localStorage
     */
    saveFavorites(favorites) {
        try {
            localStorage.setItem('favorite_cities', JSON.stringify(favorites));
        } catch (error) {
            console.error('Error saving favorites:', error);
        }
    }

    /**
     * Add recent search
     */
    addRecentSearch(query) {
        try {
            const searches = this.getRecentSearches();
            const filtered = searches.filter(s => s !== query);
            filtered.unshift(query);
            const limited = filtered.slice(0, 5);
            localStorage.setItem('recent_searches', JSON.stringify(limited));
        } catch (error) {
            console.error('Error saving recent search:', error);
        }
    }

    /**
     * Get recent searches
     */
    getRecentSearches() {
        try {
            const stored = localStorage.getItem('recent_searches');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            return [];
        }
    }

    /**
     * Load settings
     */
    loadSettings() {
        try {
            const settings = localStorage.getItem('user_settings');
            if (settings) {
                const parsed = JSON.parse(settings);
                this.temperatureUnit = parsed.temperatureUnit || 'celsius';
                
                // Update button text
                if (this.elements.unitToggle) {
                    this.elements.unitToggle.textContent = this.temperatureUnit === 'celsius' ? '°C/°F' : '°F/°C';
                }
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    /**
     * Save settings
     */
    saveSettings() {
        try {
            const settings = {
                temperatureUnit: this.temperatureUnit
            };
            localStorage.setItem('user_settings', JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    /**
     * Show/hide loading screen
     */
    showLoading() {
        this.elements.loadingScreen?.classList.remove('hidden');
    }

    hideLoading() {
        this.elements.loadingScreen?.classList.add('hidden');
    }

    /**
     * Hide initial loading screen
     */
    hideLoadingScreen() {
        setTimeout(() => {
            this.elements.loadingScreen?.classList.add('hidden');
        }, 1000);
    }

    /**
     * Show error message
     */
    showError(message) {
        if (this.elements.errorText) {
            this.elements.errorText.textContent = message;
        }
        this.elements.errorMessage?.classList.remove('hidden');
        this.elements.weatherDisplay?.classList.add('hidden');
    }

    /**
     * Hide error message
     */
    hideError() {
        this.elements.errorMessage?.classList.add('hidden');
    }

    /**
     * Retry last request
     */
    retryLastRequest() {
        const lastSearch = this.elements.searchInput.value.trim();
        
        if (lastSearch) {
            this.handleSearch();
        } else {
            this.getCurrentLocation();
        }
    }

    /**
     * Animate weather display
     */
    animateWeatherDisplay() {
        if (!this.elements.weatherDisplay) return;
        
        this.elements.weatherDisplay.classList.add('animate-fade-in');
        
        setTimeout(() => {
            this.elements.weatherDisplay.classList.remove('animate-fade-in');
        }, 500);
    }

    /**
     * Utility methods
     */
    setText(element, text) {
        if (element) {
            element.textContent = text;
        }
    }

    convertTemperature(temp) {
        return window.weatherService.convertTemperature(temp, this.temperatureUnit);
    }

    convertWindSpeed(speed) {
        return window.weatherService.convertWindSpeed(speed, 'kmh');
    }
}

// Export UIManager
window.UIManager = UIManager;

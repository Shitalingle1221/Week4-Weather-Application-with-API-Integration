/**
 * Weather Service - Simplified for Core Features
 * Handles OpenWeatherMap API calls and data processing
 */

class WeatherService {
    constructor() {
        this.config = window.CONFIG?.API_CONFIG || {};
        this.cache = new SimpleCache();
    }

    /**
     * Make API request with error handling
     */
    async makeRequest(url) {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Handle API errors
     */
    handleError(error) {
        const messages = window.CONFIG?.ERROR_MESSAGES || {};
        
        if (error.message.includes('network') || error.message.includes('fetch')) {
            return new Error(messages.network || 'Network error occurred');
        }
        
        if (error.message.includes('401') || error.message.includes('403')) {
            return new Error(messages.apiKey || 'API key error');
        }
        
        if (error.message.includes('404')) {
            return new Error(messages.notFound || 'City not found');
        }
        
        if (error.message.includes('timeout')) {
            return new Error(messages.timeout || 'Request timeout');
        }
        
        return new Error(messages.unknown || 'Unknown error occurred');
    }

    /**
     * Get current weather by city name
     */
    async getCurrentWeather(cityName, countryCode = '') {
        const cacheKey = `weather_${cityName}_${countryCode}`;
        
        // Check cache first
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;
        
        try {
            const query = countryCode ? `${cityName},${countryCode}` : cityName;
            const url = `${this.config.baseUrl}${this.config.endpoints.current}?q=${encodeURIComponent(query)}&appid=${this.config.apiKey}&units=metric`;
            
            const data = await this.makeRequest(url);
            const processedData = this.processCurrentWeather(data);
            
            // Cache the data
            this.cache.set(cacheKey, processedData, window.CONFIG?.CACHE_DURATION?.weatherData || 600000);
            
            return processedData;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Get current weather by coordinates
     */
    async getCurrentWeatherByCoords(lat, lon) {
        const cacheKey = `weather_${lat}_${lon}`;
        
        // Check cache first
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;
        
        try {
            const url = `${this.config.baseUrl}${this.config.endpoints.current}?lat=${lat}&lon=${lon}&appid=${this.config.apiKey}&units=metric`;
            
            const data = await this.makeRequest(url);
            const processedData = this.processCurrentWeather(data);
            
            // Cache the data
            this.cache.set(cacheKey, processedData, window.CONFIG?.CACHE_DURATION?.weatherData || 600000);
            
            return processedData;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Get 5-day forecast by city name
     */
    async getForecast(cityName, countryCode = '') {
        const cacheKey = `forecast_${cityName}_${countryCode}`;
        
        // Check cache first
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;
        
        try {
            const query = countryCode ? `${cityName},${countryCode}` : cityName;
            const url = `${this.config.baseUrl}${this.config.endpoints.forecast}?q=${encodeURIComponent(query)}&appid=${this.config.apiKey}&units=metric&cnt=40`;
            
            const data = await this.makeRequest(url);
            const processedData = this.processForecast(data);
            
            // Cache the data
            this.cache.set(cacheKey, processedData, window.CONFIG?.CACHE_DURATION?.forecastData || 3600000);
            
            return processedData;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Get 5-day forecast by coordinates
     */
    async getForecastByCoords(lat, lon) {
        const cacheKey = `forecast_${lat}_${lon}`;
        
        // Check cache first
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;
        
        try {
            const url = `${this.config.baseUrl}${this.config.endpoints.forecast}?lat=${lat}&lon=${lon}&appid=${this.config.apiKey}&units=metric&cnt=40`;
            
            const data = await this.makeRequest(url);
            const processedData = this.processForecast(data);
            
            // Cache the data
            this.cache.set(cacheKey, processedData, window.CONFIG?.CACHE_DURATION?.forecastData || 3600000);
            
            return processedData;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Search for cities by name
     */
    async searchCities(query, limit = 5) {
        try {
            const url = `${this.config.geoUrl}/${this.config.endpoints.geocoding}?q=${encodeURIComponent(query)}&limit=${limit}&appid=${this.config.apiKey}`;
            const data = await this.makeRequest(url);
            
            return data.map(item => ({
                name: item.name,
                country: item.country,
                state: item.state || '',
                lat: item.lat,
                lon: item.lon,
                displayName: this.formatLocationName(item)
            }));
        } catch (error) {
            throw error;
        }
    }

    /**
     * Process current weather data
     */
    processCurrentWeather(data) {
        return {
            location: {
                name: data.name,
                country: data.sys.country,
                lat: data.coord.lat,
                lon: data.coord.lon
            },
            current: {
                temperature: Math.round(data.main.temp),
                feelsLike: Math.round(data.main.feels_like),
                humidity: data.main.humidity,
                pressure: data.main.pressure,
                windSpeed: data.wind?.speed || 0,
                windDirection: data.wind?.deg || 0,
                description: data.weather[0]?.description || '',
                icon: data.weather[0]?.icon || ''
            },
            timestamp: Date.now()
        };
    }

    /**
     * Process forecast data (5-day)
     */
    processForecast(data) {
        const daily = [];
        const processed = new Map();

        // Group forecast data by day
        data.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateKey = date.toDateString();

            if (!processed.has(dateKey)) {
                processed.set(dateKey, {
                    date: date,
                    temps: [],
                    descriptions: [],
                    icons: [],
                    humidity: [],
                    windSpeed: []
                });
            }

            const dayData = processed.get(dateKey);
            dayData.temps.push(item.main.temp);
            dayData.descriptions.push(item.weather[0]?.description || '');
            dayData.icons.push(item.weather[0]?.icon || '');
            dayData.humidity.push(item.main.humidity);
            dayData.windSpeed.push(item.wind?.speed || 0);
        });

        // Create daily forecast from processed data
        processed.forEach(dayData => {
            const temps = dayData.temps;
            const high = Math.round(Math.max(...temps));
            const low = Math.round(Math.min(...temps));
            
            // Get most common description and icon
            const description = this.getMostCommon(dayData.descriptions);
            const icon = this.getMostCommon(dayData.icons);
            
            // Calculate averages
            const avgHumidity = Math.round(dayData.humidity.reduce((a, b) => a + b, 0) / dayData.humidity.length);
            const avgWindSpeed = (dayData.windSpeed.reduce((a, b) => a + b, 0) / dayData.windSpeed.length).toFixed(1);

            daily.push({
                date: dayData.date,
                high: high,
                low: low,
                description: description,
                icon: icon,
                humidity: avgHumidity,
                windSpeed: parseFloat(avgWindSpeed)
            });
        });

        return {
            location: {
                name: data.city?.name || 'Unknown',
                country: data.city?.country || '',
                lat: data.city?.coord?.lat || 0,
                lon: data.city?.coord?.lon || 0
            },
            daily: daily.slice(0, 5), // Next 5 days
            timestamp: Date.now()
        };
    }

    /**
     * Get most common item from array
     */
    getMostCommon(arr) {
        const frequency = {};
        let maxCount = 0;
        let mostCommon = arr[0];

        arr.forEach(item => {
            frequency[item] = (frequency[item] || 0) + 1;
            if (frequency[item] > maxCount) {
                maxCount = frequency[item];
                mostCommon = item;
            }
        });

        return mostCommon;
    }

    /**
     * Format location name for display
     */
    formatLocationName(location) {
        const parts = [location.name];
        
        if (location.state && location.state !== location.name) {
            parts.push(location.state);
        }
        
        if (location.country) {
            parts.push(location.country);
        }
        
        return parts.join(', ');
    }

    /**
     * Convert temperature based on unit
     */
    convertTemperature(temp, toUnit = 'celsius') {
        const units = window.CONFIG?.TEMPERATURE_UNITS || {};
        
        if (toUnit === 'fahrenheit') {
            return units.celsius?.toFahrenheit(temp) || Math.round((temp * 9/5) + 32);
        }
        
        return Math.round(temp);
    }

    /**
     * Convert wind speed based on unit
     */
    convertWindSpeed(speed, toUnit = 'kmh') {
        const units = window.CONFIG?.WIND_UNITS || {};
        const unit = units[toUnit];
        
        if (unit) {
            return Math.round(speed * unit.factor);
        }
        
        return Math.round(speed);
    }

    /**
     * Get weather icon from icon code
     */
    getWeatherIcon(iconCode) {
        const icons = window.CONFIG?.WEATHER_ICONS || {};
        return icons[iconCode] || '☀️';
    }

    /**
     * Check if API key is configured
     */
    isApiKeyConfigured() {
        return this.config.apiKey && this.config.apiKey !== 'YOUR_API_KEY_HERE';
    }
}

/**
 * Simple Cache Implementation
 */
class SimpleCache {
    constructor() {
        this.cache = new Map();
    }

    set(key, value, expiration = -1) {
        const item = {
            value: value,
            timestamp: Date.now(),
            expiration: expiration
        };
        
        this.cache.set(key, item);
    }

    get(key) {
        const item = this.cache.get(key);
        
        if (!item) return null;
        
        // Check expiration
        if (item.expiration > 0 && Date.now() > item.expiration) {
            this.cache.delete(key);
            return null;
        }
        
        return item.value;
    }

    remove(key) {
        this.cache.delete(key);
    }

    clear() {
        this.cache.clear();
    }
}

// Export WeatherService
window.WeatherService = WeatherService;

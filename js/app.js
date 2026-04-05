/**
 * Main Application for Weather App - Simplified Version
 * Initializes all components and manages the application lifecycle
 */

class WeatherApp {
    constructor() {
        this.weatherService = null;
        this.ui = null;
        this.isInitialized = false;
        
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            // Check browser support
            if (!this.checkBrowserSupport()) {
                this.showBrowserNotSupported();
                return;
            }

            // Initialize services
            this.weatherService = new WeatherService();
            this.ui = new UIManager();

            // Check API configuration
            if (!this.weatherService.isApiKeyConfigured()) {
                this.showApiKeyRequired();
                return;
            }

            // Load default location
            await this.loadDefaultLocation();

            this.isInitialized = true;
            console.log('Weather App initialized successfully');

        } catch (error) {
            console.error('Failed to initialize Weather App:', error);
            this.showInitializationError(error);
        }
    }

    /**
     * Check browser support
     */
    checkBrowserSupport() {
        // Basic requirements
        if (typeof fetch === 'undefined') {
            console.warn('Fetch API is not supported');
            return false;
        }

        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not supported');
            return false;
        }

        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            console.warn('Geolocation is not supported');
        }

        return true;
    }

    /**
     * Load default location
     */
    async loadDefaultLocation() {
        const settings = this.loadSettings();
        const lastLocation = settings.lastLocation;
        
        if (lastLocation) {
            try {
                await this.loadWeatherByLocation(lastLocation);
                return;
            } catch (error) {
                console.warn('Failed to load last location:', error);
            }
        }

        // Try geolocation as fallback
        if (navigator.geolocation) {
            try {
                await this.ui.getCurrentLocation();
            } catch (error) {
                console.warn('Geolocation failed:', error);
                // Load default city as final fallback
                await this.loadDefaultCity();
            }
        } else {
            await this.loadDefaultCity();
        }
    }

    /**
     * Load weather by location
     */
    async loadWeatherByLocation(location) {
        try {
            const weatherData = await this.weatherService.getCurrentWeatherByCoords(location.lat, location.lon);
            const forecastData = await this.weatherService.getForecastByCoords(location.lat, location.lon);
            
            this.ui.updateWeatherDisplay(weatherData, forecastData);
            
        } catch (error) {
            throw error;
        }
    }

    /**
     * Load default city
     */
    async loadDefaultCity() {
        const defaultCity = window.CONFIG?.APP_SETTINGS?.defaultCity || 'New York';
        
        try {
            const weatherData = await this.weatherService.getCurrentWeather(defaultCity);
            const forecastData = await this.weatherService.getForecast(defaultCity);
            
            this.ui.updateWeatherDisplay(weatherData, forecastData);
            
        } catch (error) {
            console.error('Failed to load default city:', error);
            throw error;
        }
    }

    /**
     * Load settings
     */
    loadSettings() {
        try {
            const settings = localStorage.getItem('user_settings');
            return settings ? JSON.parse(settings) : {};
        } catch (error) {
            console.error('Error loading settings:', error);
            return {};
        }
    }

    /**
     * Show browser not supported message
     */
    showBrowserNotSupported() {
        const message = `
            <div style="text-align: center; padding: 20px;">
                <h2>Browser Not Supported</h2>
                <p>Your browser doesn't support some features required by this app.</p>
                <p>Please upgrade to a modern browser for the best experience.</p>
            </div>
        `;
        
        document.body.innerHTML = message;
    }

    /**
     * Show API key required message
     */
    showApiKeyRequired() {
        const message = `
            <div style="text-align: center; padding: 20px; max-width: 500px; margin: 50px auto;">
                <h2>API Key Required</h2>
                <p>This weather app requires an API key to function.</p>
                <p>Please follow these steps:</p>
                <ol style="text-align: left; display: inline-block;">
                    <li>Get a free API key from <a href="https://openweathermap.org/api" target="_blank">OpenWeatherMap</a></li>
                    <li>Create a <code>.env</code> file in the project root</li>
                    <li>Add your API key: <code>OPENWEATHER_API_KEY=your_key_here</code></li>
                    <li>Restart the application</li>
                </ol>
                <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 5px; cursor: pointer;">Retry</button>
            </div>
        `;
        
        document.body.innerHTML = message;
    }

    /**
     * Show initialization error
     */
    showInitializationError(error) {
        const message = `
            <div style="text-align: center; padding: 20px; max-width: 500px; margin: 50px auto;">
                <h2>Initialization Error</h2>
                <p>Failed to initialize the weather app.</p>
                <p>Error: ${error.message}</p>
                <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 5px; cursor: pointer;">Reload</button>
            </div>
        `;
        
        document.body.innerHTML = message;
    }

    /**
     * Handle visibility change (tab focus/blur)
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // Pause auto refresh when tab is hidden
            console.log('Application is hidden');
        } else {
            // Resume auto refresh when tab is visible
            console.log('Application is visible');
            // Refresh weather data when tab becomes visible
            if (this.isInitialized && this.ui.currentWeatherData) {
                this.ui.retryLastRequest();
            }
        }
    }

    /**
     * Handle online/offline events
     */
    handleConnectivityChange() {
        if (navigator.onLine) {
            console.log('Application is online');
            // Refresh data when coming back online
            if (this.isInitialized && this.ui.currentWeatherData) {
                this.ui.retryLastRequest();
            }
        } else {
            console.log('Application is offline');
            // Show offline notification
            this.showOfflineNotification();
        }
    }

    /**
     * Show offline notification
     */
    showOfflineNotification() {
        const notification = document.createElement('div');
        notification.className = 'offline-notification';
        notification.innerHTML = `
            <p>You're offline. Some features may not be available.</p>
        `;
        
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #f59e0b;
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 10000;
        `;
        
        document.body.appendChild(notification);
        
        // Remove notification when back online
        window.addEventListener('online', () => {
            notification.remove();
        }, { once: true });
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Visibility change
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // Connectivity change
        window.addEventListener('online', () => this.handleConnectivityChange());
        window.addEventListener('offline', () => this.handleConnectivityChange());
        
        // Error handling
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
        });
        
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
        });
    }

    /**
     * Get application info
     */
    getAppInfo() {
        return {
            name: window.CONFIG?.APP_SETTINGS?.name || 'Weather App',
            version: window.CONFIG?.APP_SETTINGS?.version || '1.0.0',
            description: 'Modern weather application',
            initialized: this.isInitialized
        };
    }

    /**
     * Destroy the application
     */
    destroy() {
        this.isInitialized = false;
        console.log('Weather App destroyed');
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Create global app instance
        window.weatherApp = new WeatherApp();
        
        // Setup global event listeners
        window.weatherApp.setupEventListeners();
        
        // Make services globally available
        window.weatherService = window.weatherApp.weatherService;
        window.ui = window.weatherApp.ui;
        
        // Add app info to console for debugging
        console.log('Weather App Info:', window.weatherApp.getAppInfo());
        
    } catch (error) {
        console.error('Failed to start Weather App:', error);
        
        // Show error message to user
        document.body.innerHTML = `
            <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
                <h1>Weather App Error</h1>
                <p>Sorry, we couldn't start the weather app.</p>
                <p>Please refresh the page and try again.</p>
                <button onclick="location.reload()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 5px; cursor: pointer;">Refresh</button>
            </div>
        `;
    }
});

// Export WeatherApp
window.WeatherApp = WeatherApp;

# Weather Application with API Integration 

A comprehensive, responsive weather application with real-time weather data, forecasts, and advanced features built with  JavaScript, HTML5, and CSS3.

## 🌟 Features

### Core Functionality
- **Real-time Weather Data**: Fetch current weather from OpenWeatherMap API
- **5-Day Forecast**: Detailed weather predictions for the next 5 days
- **City Search**: Smart search with autocomplete and suggestions
- **Geolocation**: Automatic location detection with user permission
- **Unit Conversion**: Toggle between Celsius and Fahrenheit
- **Responsive Design**: Optimized for all devices (mobile, tablet, desktop)

### Advanced Features
- **Data Caching**: localStorage integration for offline functionality
- **Error Handling**: Comprehensive error management and user feedback
- **Loading States**: Smooth loading animations and transitions
- **Weather Alerts**: Severe weather notifications
- **Favorites**: Save and manage favorite locations
- **Dark/Light Mode**: Automatic theme based on time and user preference
- **Weather Icons**: Custom SVG icons for all weather conditions
- **Keyboard Shortcuts**: Enhanced accessibility with hotkeys

### Dashboard Display
```
🌤️ WEATHER DASHBOARD
=====================

📍 Current Location: New York, US
🕐 Last Updated: 2024-01-25 14:30:00

Current Weather:
────────────────
🌡️ Temperature: 12°C (Feels like: 10°C)
☁️ Conditions: Few clouds
💧 Humidity: 65%
💨 Wind: 15 km/h from NW
📊 Pressure: 1013 hPa

5-Day Forecast:
───────────────
Thu 25 Jan: ☀️ 14°C / 8°C
Fri 26 Jan: 🌤️ 13°C / 7°C  
Sat 27 Jan: 🌧️ 11°C / 6°C
Sun 28 Jan: ⛅ 12°C / 7°C
Mon 29 Jan: ☀️ 15°C / 9°C
```

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- OpenWeatherMap API key (free)

### Installation

1. **Clone or Download**
   ```bash
   git clone <repository-url>
   cd week4-weather-app
   ```

2. **Get API Key**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - Get your free API key
   - Create `.env` file in project root:
     ```
     OPENWEATHER_API_KEY=your_api_key_here
     ```

3. **Run the Application**
   - Open `index.html` in your browser
   - Or use a local server:
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Node.js
     npx serve .
     
     # PHP
     php -S localhost:8000
     ```

4. **Access the App**
   - Navigate to `http://localhost:8000`
   - Allow location access for automatic weather detection

## 📁 Project Structure

```
week4-weather-app/
├── index.html                 # Main HTML file
├── css/
│   ├── style.css             # Main styles and components
│   ├── weather-icons.css     # Weather icon styles
│   └── responsive.css        # Responsive design
├── js/
│   ├── app.js                # Main application controller
│   ├── weatherService.js     # API service and data processing
│   ├── ui.js                 # UI management and interactions
│   ├── storage.js            # LocalStorage and caching
│   └── config.js             # Configuration and constants
├── assets/
│   ├── icons/
│   │   ├── weather-icons.svg # Weather icon sprite
│   │   └── favicon.ico       # App favicon
│   └── images/               # Additional images
├── README.md                 # This file
├── .env.example              # Environment variables template
└── .gitignore                # Git ignore rules
```

## 🔧 Technical Implementation

### Step 1: API Setup
- **OpenWeatherMap Integration**: RESTful API calls with proper error handling
- **Rate Limiting**: Built-in request throttling and retry logic
- **Data Validation**: Comprehensive API response validation
- **Fallback Providers**: Support for multiple weather APIs

### Step 2: HTML Structure
- **Semantic HTML5**: Proper use of modern HTML elements
- **Accessibility**: ARIA labels and screen reader support
- **SEO Optimized**: Meta tags and structured data
- **Progressive Enhancement**: Works without JavaScript

### Step 3: JavaScript Implementation
- **Modular Architecture**: Separation of concerns with ES6 modules
- **Async/Await**: Modern asynchronous programming patterns
- **Error Boundaries**: Comprehensive error handling
- **Performance**: Optimized DOM manipulation and event handling

### Step 4: CSS Styling
- **CSS Variables**: Dynamic theming and easy customization
- **Flexbox/Grid**: Modern layout techniques
- **Animations**: Smooth transitions and micro-interactions
- **Mobile-First**: Progressive enhancement for larger screens

### Step 5: Advanced Features
- **Service Worker**: Offline functionality and caching
- **Web Workers**: Background data processing
- **Geolocation API**: Precise location detection
- **Notification API**: Weather alerts and updates

## 🌐 API Integration

### OpenWeatherMap Endpoints
```javascript
// Current Weather
GET https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric

// 5-Day Forecast
GET https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={API_KEY}&units=metric

// Geocoding
GET https://api.openweathermap.org/geo/1.0/direct?q={city}&limit=5&appid={API_KEY}
```


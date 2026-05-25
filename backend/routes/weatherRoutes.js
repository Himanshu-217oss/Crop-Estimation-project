const express = require("express");
const router = express.Router();
const axios = require("axios");
require("dotenv").config();

// Realistic fallback weather data for Indian agricultural regions (May 2026)
const fallbackWeatherData = {
  "Punjab": {
    region: "Punjab",
    city: "Ludhiana",
    current: {
      temp: 38,
      feelsLike: 42,
      condition: "Clear",
      description: "Hot and sunny - Pre-monsoon season",
      humidity: 35,
      windSpeed: 18,
      pressure: 1008,
      visibility: 10,
      cloudCover: 5,
      rainChance: 10
    },
    forecast: [
      { day: "Mon", high: 40, low: 28, condition: "Clear", rain: 5, humidity: 32, windSpeed: 16, icon: "☀️" },
      { day: "Tue", high: 39, low: 27, condition: "Partly Cloudy", rain: 15, humidity: 38, windSpeed: 18, icon: "⛅" },
      { day: "Wed", high: 37, low: 26, condition: "Cloudy", rain: 35, humidity: 45, windSpeed: 22, icon: "⛅" },
      { day: "Thu", high: 32, low: 24, condition: "Rainy", rain: 70, humidity: 75, windSpeed: 28, icon: "🌧️" },
      { day: "Fri", high: 35, low: 25, condition: "Cloudy", rain: 40, humidity: 60, windSpeed: 20, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Haryana": {
    region: "Haryana",
    city: "Faridabad",
    current: {
      temp: 39,
      feelsLike: 43,
      condition: "Clear",
      description: "Hot pre-monsoon conditions",
      humidity: 33,
      windSpeed: 16,
      pressure: 1009,
      visibility: 11,
      cloudCover: 8,
      rainChance: 12
    },
    forecast: [
      { day: "Mon", high: 41, low: 29, condition: "Clear", rain: 8, humidity: 30, windSpeed: 14, icon: "☀️" },
      { day: "Tue", high: 40, low: 28, condition: "Sunny", rain: 10, humidity: 35, windSpeed: 15, icon: "☀️" },
      { day: "Wed", high: 38, low: 27, condition: "Cloudy", rain: 30, humidity: 42, windSpeed: 20, icon: "⛅" },
      { day: "Thu", high: 33, low: 25, condition: "Rainy", rain: 65, humidity: 72, windSpeed: 26, icon: "🌧️" },
      { day: "Fri", high: 36, low: 26, condition: "Cloudy", rain: 38, humidity: 58, windSpeed: 18, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Maharashtra": {
    region: "Maharashtra",
    city: "Aurangabad",
    current: {
      temp: 35,
      feelsLike: 38,
      condition: "Partly Cloudy",
      description: "Warm with scattered clouds",
      humidity: 48,
      windSpeed: 14,
      pressure: 1007,
      visibility: 12,
      cloudCover: 25,
      rainChance: 20
    },
    forecast: [
      { day: "Mon", high: 36, low: 25, condition: "Sunny", rain: 15, humidity: 45, windSpeed: 12, icon: "☀️" },
      { day: "Tue", high: 37, low: 26, condition: "Partly Cloudy", rain: 18, humidity: 48, windSpeed: 13, icon: "⛅" },
      { day: "Wed", high: 34, low: 24, condition: "Cloudy", rain: 40, humidity: 55, windSpeed: 16, icon: "⛅" },
      { day: "Thu", high: 30, low: 22, condition: "Rainy", rain: 75, humidity: 78, windSpeed: 22, icon: "🌧️" },
      { day: "Fri", high: 32, low: 23, condition: "Cloudy", rain: 45, humidity: 65, windSpeed: 17, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Karnataka": {
    region: "Karnataka",
    city: "Belgaum",
    current: {
      temp: 32,
      feelsLike: 35,
      condition: "Partly Cloudy",
      description: "Warm with increasing clouds",
      humidity: 55,
      windSpeed: 15,
      pressure: 1006,
      visibility: 11,
      cloudCover: 40,
      rainChance: 25
    },
    forecast: [
      { day: "Mon", high: 33, low: 24, condition: "Cloudy", rain: 20, humidity: 52, windSpeed: 14, icon: "⛅" },
      { day: "Tue", high: 34, low: 25, condition: "Cloudy", rain: 25, humidity: 55, windSpeed: 15, icon: "⛅" },
      { day: "Wed", high: 31, low: 23, condition: "Rainy", rain: 50, humidity: 68, windSpeed: 18, icon: "🌧️" },
      { day: "Thu", high: 28, low: 21, condition: "Rainy", rain: 70, humidity: 75, windSpeed: 20, icon: "🌧️" },
      { day: "Fri", high: 30, low: 22, condition: "Cloudy", rain: 40, humidity: 62, windSpeed: 16, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Bihar": {
    region: "Bihar",
    city: "Patna",
    current: {
      temp: 36,
      feelsLike: 39,
      condition: "Cloudy",
      description: "Hot and humid - Pre-monsoon conditions",
      humidity: 62,
      windSpeed: 17,
      pressure: 1008,
      visibility: 9,
      cloudCover: 50,
      rainChance: 30
    },
    forecast: [
      { day: "Mon", high: 37, low: 26, condition: "Cloudy", rain: 25, humidity: 60, windSpeed: 16, icon: "⛅" },
      { day: "Tue", high: 36, low: 25, condition: "Rainy", rain: 60, humidity: 75, windSpeed: 20, icon: "🌧️" },
      { day: "Wed", high: 33, low: 24, condition: "Rainy", rain: 72, humidity: 80, windSpeed: 22, icon: "🌧️" },
      { day: "Thu", high: 32, low: 23, condition: "Cloudy", rain: 45, humidity: 70, windSpeed: 18, icon: "⛅" },
      { day: "Fri", high: 34, low: 24, condition: "Partly Cloudy", rain: 35, humidity: 65, windSpeed: 16, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Uttar Pradesh": {
    region: "Uttar Pradesh",
    city: "Kanpur",
    current: {
      temp: 37,
      feelsLike: 40,
      condition: "Clear",
      description: "Hot and dry - Pre-monsoon",
      humidity: 40,
      windSpeed: 15,
      pressure: 1008,
      visibility: 10,
      cloudCover: 10,
      rainChance: 15
    },
    forecast: [
      { day: "Mon", high: 39, low: 27, condition: "Clear", rain: 10, humidity: 38, windSpeed: 14, icon: "☀️" },
      { day: "Tue", high: 38, low: 26, condition: "Cloudy", rain: 20, humidity: 42, windSpeed: 16, icon: "⛅" },
      { day: "Wed", high: 36, low: 25, condition: "Cloudy", rain: 35, humidity: 50, windSpeed: 19, icon: "⛅" },
      { day: "Thu", high: 31, low: 23, condition: "Rainy", rain: 60, humidity: 72, windSpeed: 24, icon: "🌧️" },
      { day: "Fri", high: 34, low: 24, condition: "Cloudy", rain: 40, humidity: 60, windSpeed: 18, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Rajasthan": {
    region: "Rajasthan",
    city: "Jaipur",
    current: {
      temp: 40,
      feelsLike: 44,
      condition: "Clear",
      description: "Very hot and dry conditions",
      humidity: 28,
      windSpeed: 18,
      pressure: 1007,
      visibility: 12,
      cloudCover: 2,
      rainChance: 5
    },
    forecast: [
      { day: "Mon", high: 42, low: 30, condition: "Clear", rain: 3, humidity: 26, windSpeed: 16, icon: "☀️" },
      { day: "Tue", high: 41, low: 29, condition: "Clear", rain: 5, humidity: 28, windSpeed: 17, icon: "☀️" },
      { day: "Wed", high: 39, low: 28, condition: "Partly Cloudy", rain: 15, humidity: 35, windSpeed: 19, icon: "⛅" },
      { day: "Thu", high: 36, low: 26, condition: "Cloudy", rain: 25, humidity: 42, windSpeed: 21, icon: "⛅" },
      { day: "Fri", high: 38, low: 27, condition: "Cloudy", rain: 20, humidity: 38, windSpeed: 18, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  },
  "Tamil Nadu": {
    region: "Tamil Nadu",
    city: "Coimbatore",
    current: {
      temp: 33,
      feelsLike: 36,
      condition: "Partly Cloudy",
      description: "Warm and humid with scattered clouds",
      humidity: 68,
      windSpeed: 14,
      pressure: 1005,
      visibility: 10,
      cloudCover: 35,
      rainChance: 28
    },
    forecast: [
      { day: "Mon", high: 34, low: 26, condition: "Cloudy", rain: 30, humidity: 65, windSpeed: 15, icon: "⛅" },
      { day: "Tue", high: 35, low: 27, condition: "Rainy", rain: 55, humidity: 75, windSpeed: 17, icon: "🌧️" },
      { day: "Wed", high: 33, low: 26, condition: "Rainy", rain: 65, humidity: 78, windSpeed: 18, icon: "🌧️" },
      { day: "Thu", high: 32, low: 25, condition: "Cloudy", rain: 45, humidity: 72, windSpeed: 16, icon: "⛅" },
      { day: "Fri", high: 34, low: 26, condition: "Cloudy", rain: 35, humidity: 68, windSpeed: 15, icon: "⛅" }
    ],
    alerts: [],
    recommendations: []
  }
};

// Coordinates for major agricultural regions in India
const regionCoordinates = {
  "Punjab": { lat: 31.1471, lon: 75.3412, city: "Ludhiana" },
  "Haryana": { lat: 29.0588, lon: 77.0745, city: "Faridabad" },
  "Maharashtra": { lat: 19.7515, lon: 75.7139, city: "Aurangabad" },
  "Karnataka": { lat: 15.3173, lon: 75.7139, city: "Belgaum" },
  "Bihar": { lat: 25.5941, lon: 85.1376, city: "Patna" },
  "Uttar Pradesh": { lat: 27.5941, lon: 81.3376, city: "Kanpur" },
  "Rajasthan": { lat: 27.5941, lon: 73.3376, city: "Jaipur" },
  "Tamil Nadu": { lat: 11.1271, lon: 78.6569, city: "Coimbatore" }
};

// Function to get weather icon based on condition
const getWeatherIcon = (main) => {
  const iconMap = {
    "Clear": "☀️",
    "Clouds": "☁️",
    "Cloudy": "⛅",
    "Partly Cloudy": "⛅",
    "Rainy": "🌧️",
    "Rain": "🌧️",
    "Drizzle": "🌦️",
    "Thunderstorm": "⛈️",
    "Snow": "❄️",
    "Mist": "🌫️",
    "Fog": "🌫️",
    "Smoke": "💨",
    "Haze": "🌫️"
  };
  return iconMap[main] || "🌤️";
};

// Function to generate agricultural recommendations based on weather
const generateRecommendations = (weatherData, region) => {
  const recommendations = [];
  const temp = weatherData.current.temp;
  const humidity = weatherData.current.humidity;
  const rainChance = weatherData.current.rainChance;
  const windSpeed = weatherData.current.windSpeed;

  if (temp < 5) {
    recommendations.push("❄️ Frost protection needed - Use mulch or covers for sensitive crops");
  } else if (temp < 10) {
    recommendations.push("🌡️ Cold conditions - Monitor crop health and provide wind protection");
  } else if (temp > 35) {
    recommendations.push("🔥 High temperature - Increase irrigation frequency and use shade techniques");
  }

  if (humidity > 80) {
    recommendations.push("💧 High humidity - Watch for fungal diseases, ensure good air circulation");
  } else if (humidity < 40) {
    recommendations.push("💧 Low humidity - Increase irrigation frequency to maintain soil moisture");
  }

  if (rainChance > 60) {
    recommendations.push("🌧️ Heavy rain expected - Ensure drainage is working, avoid pesticide application");
    recommendations.push("🌾 Plan harvesting before rain arrives");
  } else if (rainChance < 20) {
    recommendations.push("☀️ Dry conditions - Plan irrigation schedule, avoid unnecessary water loss");
  }

  if (windSpeed > 20) {
    recommendations.push("💨 Strong winds expected - Provide wind breaks, avoid spraying pesticides");
  }

  if (recommendations.length === 0) {
    recommendations.push("✅ Favorable weather conditions - Continue regular farming activities");
    recommendations.push("🌾 Good time for field operations and crop maintenance");
  }

  return recommendations;
};

// Function to generate alerts based on weather conditions
const generateAlerts = (weatherData, region) => {
  const alerts = [];
  const temp = weatherData.current.temp;
  const humidity = weatherData.current.humidity;
  const rainChance = weatherData.current.rainChance;

  if (temp < 2) {
    alerts.push({
      type: "Frost Warning",
      severity: "high",
      description: "Severe frost conditions expected. Provide maximum crop protection."
    });
  } else if (temp < 5) {
    alerts.push({
      type: "Frost Alert",
      severity: "medium",
      description: "Frost risk present. Apply frost protection measures for sensitive crops."
    });
  }

  if (rainChance > 75) {
    alerts.push({
      type: "Heavy Rain Alert",
      severity: "high",
      description: "Heavy rainfall expected. Ensure drainage systems are operational."
    });
  }

  if (humidity > 85) {
    alerts.push({
      type: "High Humidity Alert",
      severity: "medium",
      description: "Very high humidity increases fungal disease risk. Monitor crops closely."
    });
  }

  return alerts;
};

// Get weather for a specific region
router.get("/:region", async (req, res) => {
  try {
    const region = req.params.region;
    
    if (!fallbackWeatherData[region]) {
      return res.status(400).json({ 
        message: "Region not found. Available regions: " + Object.keys(fallbackWeatherData).join(", ") 
      });
    }

    // Try to fetch from real API if key exists
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (apiKey && apiKey.trim()) {
      try {
        const coords = regionCoordinates[region];
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${apiKey}&units=metric`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&appid=${apiKey}&units=metric`;

        const [currentResponse, forecastResponse] = await Promise.all([
          axios.get(currentWeatherUrl),
          axios.get(forecastUrl)
        ]);

        const current = currentResponse.data;
        const forecast = forecastResponse.data;

        // Process current weather
        const currentWeather = {
          temp: Math.round(current.main.temp),
          feelsLike: Math.round(current.main.feels_like),
          condition: current.weather[0].main,
          description: current.weather[0].description,
          humidity: current.main.humidity,
          windSpeed: Math.round(current.wind.speed * 3.6),
          pressure: current.main.pressure,
          visibility: Math.round(current.visibility / 1000),
          cloudCover: current.clouds.all,
          rainChance: current.clouds.all
        };

        // Process 5-day forecast
        const forecastDays = [];
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
        let dayIndex = 0;
        const processedDates = new Set();

        for (let i = 0; i < forecast.list.length && dayIndex < 5; i++) {
          const item = forecast.list[i];
          const date = new Date(item.dt * 1000).toLocaleDateString();

          if (!processedDates.has(date) && new Date(item.dt * 1000).getHours() >= 11 && new Date(item.dt * 1000).getHours() <= 13) {
            processedDates.add(date);
            forecastDays.push({
              day: days[dayIndex] || "Day",
              high: Math.round(item.main.temp_max),
              low: Math.round(item.main.temp_min),
              condition: item.weather[0].main,
              rain: Math.round(item.pop * 100),
              humidity: item.main.humidity,
              windSpeed: Math.round(item.wind.speed * 3.6),
              icon: getWeatherIcon(item.weather[0].main)
            });
            dayIndex++;
          }
        }

        while (forecastDays.length < 5) {
          const lastDay = forecastDays[forecastDays.length - 1];
          forecastDays.push({
            day: days[forecastDays.length] || "Day",
            high: lastDay.high,
            low: lastDay.low,
            condition: lastDay.condition,
            rain: lastDay.rain,
            humidity: lastDay.humidity,
            windSpeed: lastDay.windSpeed,
            icon: lastDay.icon
          });
        }

        const weatherObj = {
          current: currentWeather,
          forecast: forecastDays,
          alerts: [],
          recommendations: []
        };

        weatherObj.alerts = generateAlerts(weatherObj, region);
        weatherObj.recommendations = generateRecommendations(weatherObj, region);

        return res.json({
          region,
          city: regionCoordinates[region].city,
          source: "live",
          ...weatherObj
        });
      } catch (apiError) {
        // Fall through to use fallback data
        console.log(`Weather API failed for ${region}, using fallback data:`, apiError.message);
      }
    }

    // Use fallback data
    const weatherData = fallbackWeatherData[region];
    const processedWeatherData = {
      ...weatherData,
      source: "fallback"
    };
    
    processedWeatherData.alerts = generateAlerts(processedWeatherData, region);
    processedWeatherData.recommendations = generateRecommendations(processedWeatherData, region);

    res.json(processedWeatherData);

  } catch (err) {
    console.error("Weather endpoint error:", err.message);
    res.status(500).json({ 
      message: "Error fetching weather data", 
      error: err.message 
    });
  }
});

// Get all available regions
router.get("/", (req, res) => {
  res.json({
    regions: Object.keys(fallbackWeatherData),
    count: Object.keys(fallbackWeatherData).length
  });
});

module.exports = router;

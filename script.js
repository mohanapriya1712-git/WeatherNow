
// WeatherNow - Week 3: Live Weather using Open-Meteo API

let unit = "C";
let currentWeatherData = null;
let forecastWeatherData = [];

// HTML elements
const cityName = document.querySelector(".city-name");
const currentTemp = document.querySelector(".current-temp");
const condition = document.querySelector(".condition");
const weatherIcon = document.querySelector(".weather-icon");
const forecastContainer = document.getElementById("forecast-container");
const unitToggle = document.getElementById("unit-toggle");
const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchMessage = document.getElementById("search-message");
const searchButton = form.querySelector('button[type="submit"]');

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

// Display temperature based on selected unit
function formatTemperature(celsius) {
    const temperature = Math.round(celsius);

    if (unit === "F") {
        return toFahrenheit(temperature) + "°F";
    }

    return temperature + "°C";
}

// Convert Open-Meteo weather codes into descriptions
function getWeatherDescription(code) {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67].includes(code)) return "Rainy";
    if ([71, 73, 75, 77].includes(code)) return "Snowy";
    if ([80, 81, 82].includes(code)) return "Rain Showers";
    if ([85, 86].includes(code)) return "Snow Showers";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";

    return "Unknown";
}

// Get weather emoji
function getWeatherEmoji(code) {
    if (code === 0) return "☀️";
    if ([1, 2].includes(code)) return "🌤️";
    if (code === 3) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";

    return "🌤️";
}

// API 1: Get city coordinates
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    console.log("Geocoding data:", data);

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}

// API 2: Get live weather
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather information.");
    }

    const data = await response.json();

    console.log("Weather data:", data);

    return data;
}

// Display current weather
function renderCurrent(data) {
    cityName.textContent = data.city;
    currentTemp.textContent = formatTemperature(data.temperature);
    condition.textContent = data.condition;
    weatherIcon.textContent = getWeatherEmoji(data.weatherCode);

    const details = document.querySelectorAll(".weather-details strong");

    details[0].textContent = data.wind + " km/h";
    details[1].textContent = data.humidity + "%";

    document.querySelector(".sunrise-time").textContent = data.sunrise;
    document.querySelector(".sunset-time").textContent = data.sunset;
}

// Display 7-day forecast
function renderForecast(days) {
    forecastContainer.innerHTML = "";

    days.forEach(function(day) {
        const forecastCard = document.createElement("div");
        forecastCard.className = "forecast-card";

        const dayHeading = document.createElement("h3");
        dayHeading.textContent = day.day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = getWeatherEmoji(day.weatherCode);

        const maxTemp = document.createElement("p");
        maxTemp.textContent = "Max: " + formatTemperature(day.maxTemperature);

        const minTemp = document.createElement("p");
        minTemp.textContent = "Min: " + formatTemperature(day.minTemperature);

        const description = document.createElement("p");
        description.textContent = day.condition;

        forecastCard.append(
            dayHeading,
            icon,
            maxTemp,
            minTemp,
            description
        );

        forecastContainer.appendChild(forecastCard);
    });
}

// Convert API data into our dashboard format
function prepareWeatherData(city, apiData) {
    const current = apiData.current;
    const daily = apiData.daily;

    currentWeatherData = {
        city: city,
        temperature: current.temperature_2m,
        weatherCode: current.weather_code,
        condition: getWeatherDescription(current.weather_code),
        wind: Math.round(current.wind_speed_10m),
        humidity: current.relative_humidity_2m,
        sunrise: new Date(daily.sunrise[0]).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit"
        }),
        sunset: new Date(daily.sunset[0]).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit"
        })
    };

    forecastWeatherData = daily.time.map(function(date, index) {
        return {
            day: new Date(date + "T12:00:00").toLocaleDateString("en-US", {
                weekday: "short"
            }),
            maxTemperature: daily.temperature_2m_max[index],
            minTemperature: daily.temperature_2m_min[index],
            weatherCode: daily.weather_code[index],
            condition: getWeatherDescription(daily.weather_code[index])
        };
    });
}

// Render the complete dashboard
function renderWeather() {
    if (!currentWeatherData) return;

    renderCurrent(currentWeatherData);
    renderForecast(forecastWeatherData);
}

// Main function to search and display weather
async function loadWeather(city) {
    searchButton.disabled = true;
    searchMessage.textContent = "Loading weather data...";
    forecastContainer.innerHTML = "";

    try {
        const location = await getCoordinates(city);

        if (!location) {
            searchMessage.textContent = "City not found. Please try another city.";
            return;
        }

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        const displayCity = location.name +
            (location.country ? ", " + location.country : "");

        prepareWeatherData(displayCity, weatherData);
        renderWeather();

        searchMessage.textContent =
            "Live weather updated for " + displayCity;

    } catch (error) {
        console.error("Weather error:", error);

        searchMessage.textContent =
            "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        searchButton.disabled = false;
    }
}

// Search form
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        searchMessage.textContent = "Please enter a city name!";
        return;
    }

    loadWeather(city);
    cityInput.value = "";
});

// Celsius / Fahrenheit toggle
unitToggle.addEventListener("click", function() {
    if (unit === "C") {
        unit = "F";
        unitToggle.textContent = "Switch to °C";
    } else {
        unit = "C";
        unitToggle.textContent = "Switch to °F";
    }

    renderWeather();
});

// Load Hyderabad weather when the page opens
loadWeather("Hyderabad");

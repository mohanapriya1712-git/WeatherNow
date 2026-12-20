
// WeatherNow - Week 4: Saved Cities, LocalStorage & Live Weather

let unit = localStorage.getItem("weatherUnit") || "C";
let currentWeatherData = null;
let forecastWeatherData = [];
let currentLocation = null;

let savedCities = [];

try {
    savedCities = JSON.parse(localStorage.getItem("savedCities")) || [];
    if (!Array.isArray(savedCities)) savedCities = [];
} catch (error) {
    savedCities = [];
}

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

// Week 4 elements
const saveCityButton = document.getElementById("save-city-button");
const savedCitiesContainer = document.getElementById("saved-cities-container");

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

// Save data to localStorage
function saveToStorage() {
    localStorage.setItem("savedCities", JSON.stringify(savedCities));
}

// API 1: Get city coordinates
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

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

    return await response.json();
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

// Convert API data into dashboard format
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

// Render complete dashboard
function renderWeather() {
    if (!currentWeatherData) return;

    renderCurrent(currentWeatherData);
    renderForecast(forecastWeatherData);
}

// Remember the last searched city
function rememberLastCity(location) {
    localStorage.setItem("lastSearchedCity", JSON.stringify({
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude
    }));
}

// Main function: search a city or load saved coordinates
async function loadWeather(cityOrLocation) {
    searchButton.disabled = true;
    searchMessage.textContent = "Loading weather data...";
    forecastContainer.innerHTML = "";

    if (saveCityButton) {
        saveCityButton.disabled = true;
    }

    try {
        let location;

        // Saved cities already have coordinates.
        // Search cities need geocoding first.
        if (typeof cityOrLocation === "string") {
            location = await getCoordinates(cityOrLocation);

            if (!location) {
                searchMessage.textContent =
                    "City not found. Please try another city.";
                return;
            }
        } else {
            location = cityOrLocation;
        }

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        const displayCity = location.name +
            (location.country && !location.name.includes(location.country)
                ? ", " + location.country
                : "");

        currentLocation = {
            name: displayCity,
            latitude: location.latitude,
            longitude: location.longitude
        };

        prepareWeatherData(displayCity, weatherData);
        renderWeather();

        rememberLastCity(currentLocation);

        searchMessage.textContent =
            "Live weather updated for " + displayCity;

        if (saveCityButton) {
            saveCityButton.disabled = false;
        }

    } catch (error) {
        console.error("Weather error:", error);

        searchMessage.textContent =
            "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        searchButton.disabled = false;
    }
}

// Save current city to favourites
function saveCurrentCity() {
    if (!currentLocation) return;

    const alreadySaved = savedCities.some(function(city) {
        return city.name.toLowerCase() ===
            currentLocation.name.toLowerCase();
    });

    if (alreadySaved) {
        searchMessage.textContent = "This city is already saved!";
        return;
    }

    savedCities.push({
        name: currentLocation.name,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude
    });

    saveToStorage();
    renderSavedCities();

    searchMessage.textContent =
        currentLocation.name + " added to your saved cities!";
}

// Display saved city chips
function renderSavedCities() {
    if (!savedCitiesContainer) return;

    savedCitiesContainer.innerHTML = "";

    if (savedCities.length === 0) {
        savedCitiesContainer.textContent = "No saved cities yet.";
        return;
    }

    savedCities.forEach(function(city, index) {
        const chip = document.createElement("div");
        chip.className = "saved-city-chip";

        const loadButton = document.createElement("button");
        loadButton.type = "button";
        loadButton.className = "saved-city-load";
        loadButton.textContent = city.name;
        loadButton.setAttribute("aria-label", "Load weather for " + city.name);

        loadButton.addEventListener("click", function() {
            loadWeather(city);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-city-button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Remove " + city.name);

        removeButton.addEventListener("click", function() {
            removeSavedCity(index);
        });

        chip.append(loadButton, removeButton);
        savedCitiesContainer.appendChild(chip);
    });
}

// Remove a saved city
function removeSavedCity(index) {
    savedCities.splice(index, 1);

    saveToStorage();
    renderSavedCities();

    searchMessage.textContent = "Saved city removed.";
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

// Save city button
if (saveCityButton) {
    saveCityButton.addEventListener("click", saveCurrentCity);
}

// Celsius / Fahrenheit toggle
unitToggle.addEventListener("click", function() {
    unit = unit === "C" ? "F" : "C";

    localStorage.setItem("weatherUnit", unit);

    updateUnitButton();
    renderWeather();
});

// Update unit button text
function updateUnitButton() {
    unitToggle.textContent =
        unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Start the app
renderSavedCities();
updateUnitButton();

let lastCity = null;

try {
    lastCity = JSON.parse(localStorage.getItem("lastSearchedCity"));
} catch (error) {
    lastCity = null;
}

if (
    lastCity &&
    lastCity.name &&
    Number.isFinite(lastCity.latitude) &&
    Number.isFinite(lastCity.longitude)
) {
    loadWeather(lastCity);
} else {
    loadWeather("Hyderabad");
}

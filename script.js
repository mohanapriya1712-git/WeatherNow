
// WeatherNow - Week 2 JavaScript

// 1. Sample weather data
const sampleWeather = {
    current: {
        city: "Hyderabad",
        temperature: 32,
        condition: "Sunny",
        wind: "12 km/h",
        humidity: "45%",
        sunrise: "06:15 AM",
        sunset: "06:20 PM"
    },

    daily: [
        { day: "Mon", temperature: 32, condition: "Sunny" },
        { day: "Tue", temperature: 30, condition: "Cloudy" },
        { day: "Wed", temperature: 29, condition: "Rainy" },
        { day: "Thu", temperature: 31, condition: "Sunny" },
        { day: "Fri", temperature: 28, condition: "Cloudy" },
        { day: "Sat", temperature: 30, condition: "Rainy" },
        { day: "Sun", temperature: 33, condition: "Sunny" }
    ]
};

// 2. Temperature unit
let unit = "C";

// 3. Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

// 4. Display temperature with selected unit
function formatTemperature(celsius) {
    if (unit === "F") {
        return toFahrenheit(celsius) + "°F";
    }

    return celsius + "°C";
}

// 5. Get weather emoji
function getWeatherEmoji(condition) {
    const weather = condition.toLowerCase();

    if (weather.includes("sunny")) {
        return "☀️";
    } else if (weather.includes("cloudy")) {
        return "☁️";
    } else if (weather.includes("rain")) {
        return "🌧️";
    } else {
        return "🌤️";
    }
}

// 6. Get HTML elements
const cityName = document.querySelector(".city-name");
const currentTemp = document.querySelector(".current-temp");
const condition = document.querySelector(".condition");
const weatherIcon = document.querySelector(".weather-icon");

const forecastContainer = document.getElementById("forecast-container");
const unitToggle = document.getElementById("unit-toggle");

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchMessage = document.getElementById("search-message");

// 7. Render current weather
function renderCurrent(data) {
    cityName.textContent = data.city;
    currentTemp.textContent = formatTemperature(data.temperature);
    condition.textContent = data.condition;
    weatherIcon.textContent = getWeatherEmoji(data.condition);

    const details = document.querySelectorAll(".weather-details strong");

    details[0].textContent = data.wind;
    details[1].textContent = data.humidity;

    document.querySelector(".sunrise-time").textContent = data.sunrise;
    document.querySelector(".sunset-time").textContent = data.sunset;
}

// 8. Render 7-day forecast dynamically
function renderForecast(days) {
    forecastContainer.innerHTML = "";

    days.forEach(function(day) {
        const forecastCard = document.createElement("div");

        forecastCard.className = "forecast-card";

        forecastCard.innerHTML = `
            <h3>${day.day}</h3>
            <div class="forecast-icon">
                ${getWeatherEmoji(day.condition)}
            </div>
            <p>${formatTemperature(day.temperature)}</p>
            <p>${day.condition}</p>
        `;

        forecastContainer.appendChild(forecastCard);
    });
}

// 9. Render complete weather dashboard
function renderWeather() {
    renderCurrent(sampleWeather.current);
    renderForecast(sampleWeather.daily);
}

// 10. Celsius / Fahrenheit toggle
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

// 11. City search
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        searchMessage.textContent = "Please enter a city name!";
        return;
    }

    // Display the entered city name.
    // Weather information remains sample data for this task.
    sampleWeather.current.city =
        city.charAt(0).toUpperCase() + city.slice(1);

    renderWeather();

    searchMessage.textContent =
        "Showing sample weather data for " + sampleWeather.current.city;

    cityInput.value = "";
});

// 12. Display weather when page loads
renderWeather();


// WeatherNow - JavaScript

// Sample weather information
const weatherData = {

    hyderabad: {
        city: "Hyderabad",
        temperature: "32°C",
        condition: "Sunny",
        icon: "☀️",
        wind: "12 km/h",
        humidity: "45%",
        sunrise: "06:15 AM",
        sunset: "06:20 PM"
    },

    chennai: {
        city: "Chennai",
        temperature: "30°C",
        condition: "Cloudy",
        icon: "☁️",
        wind: "15 km/h",
        humidity: "60%",
        sunrise: "06:05 AM",
        sunset: "06:10 PM"
    },

    mumbai: {
        city: "Mumbai",
        temperature: "29°C",
        condition: "Rainy",
        icon: "🌧️",
        wind: "18 km/h",
        humidity: "75%",
        sunrise: "06:45 AM",
        sunset: "06:05 PM"
    },

    delhi: {
        city: "Delhi",
        temperature: "28°C",
        condition: "Partly Cloudy",
        icon: "🌤️",
        wind: "10 km/h",
        humidity: "50%",
        sunrise: "06:30 AM",
        sunset: "05:30 PM"
    }
};


// Get HTML elements
const form = document.getElementById("weather-form");

const cityInput = document.getElementById("city-input");


// Search city
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim().toLowerCase();


    // Check empty input
    if (city === "") {

        alert("Please enter a city name!");

        return;
    }


    // Get weather information
    const weather = weatherData[city];


    if (weather) {

        // Update city name
        document.querySelector(".city-name").textContent =
            weather.city;


        // Update temperature
        document.querySelector(".current-temp").textContent =
            weather.temperature;


        // Update weather condition
        document.querySelector(".condition").textContent =
            weather.condition;


        // Update weather icon
        document.querySelector(".weather-icon").textContent =
            weather.icon;


        // Update wind speed and humidity
        const details = document.querySelectorAll(
            ".weather-details strong"
        );

        details[0].textContent = weather.wind;

        details[1].textContent = weather.humidity;


        // Update sunrise and sunset
        document.querySelector(".sunrise-time").textContent =
            weather.sunrise;

        document.querySelector(".sunset-time").textContent =
            weather.sunset;


        // Clear search input
        cityInput.value = "";


    } else {

        alert(
            "Weather data not available! Try Hyderabad, Chennai, Mumbai or Delhi."
        );

    }

});

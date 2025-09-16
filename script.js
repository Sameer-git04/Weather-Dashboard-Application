document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('search-form');
    const cityInput = document.getElementById('city-input');
    const weatherDataContainer = document.getElementById('weather-data');
    const errorMessage = document.getElementById('error-message');
    const loader = document.getElementById('loader');

    // --- STEP 1: PASTE YOUR API KEY HERE ---
    const API_KEY = '381caf18587c29d66ca2f3518f21d41d';

    // Elements for current weather
    const cityNameEl = document.getElementById('city-name');
    const currentDateEl = document.getElementById('current-date');
    const currentTempEl = document.getElementById('current-temp');
    const weatherDescEl = document.getElementById('weather-desc');
    const humidityEl = document.getElementById('humidity');
    const windSpeedEl = document.getElementById('wind-speed');
    const currentWeatherIconEl = document.getElementById('current-weather-icon');

    // Element for forecast
    const forecastCardsContainer = document.getElementById('forecast-cards');

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    });

    async function getWeatherData(city) {
        loader.classList.remove('hide');
        weatherDataContainer.classList.add('hide');
        errorMessage.classList.add('hide');

        const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

        try {
            const [currentWeatherResponse, forecastResponse] = await Promise.all([
                fetch(currentWeatherURL),
                fetch(forecastURL)
            ]);

            if (!currentWeatherResponse.ok) {
                // If the first API call fails, we know the city is likely invalid
                throw new Error('City not found. Please check the spelling.');
            }

            const currentWeatherData = await currentWeatherResponse.json();
            const forecastData = await forecastResponse.json();
            
            updateCurrentWeather(currentWeatherData);
            updateForecast(forecastData);

            weatherDataContainer.classList.remove('hide');

        } catch (error) {
            console.error("Error fetching weather data:", error); // Logs the error for debugging
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('hide');
        } finally {
            loader.classList.add('hide');
            cityInput.value = '';
        }
    }

    function updateCurrentWeather(data) {
        cityNameEl.textContent = data.name;
        currentDateEl.textContent = new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        currentTempEl.textContent = `${Math.round(data.main.temp)}°C`;
        weatherDescEl.textContent = data.weather[0].description;
        humidityEl.textContent = `${data.main.humidity}%`;
        windSpeedEl.textContent = `${data.wind.speed} m/s`;
        currentWeatherIconEl.className = getWeatherIcon(data.weather[0].id);
    }
    
    function updateForecast(data) {
        forecastCardsContainer.innerHTML = ''; 

        const dailyForecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));

        dailyForecasts.forEach(forecast => {
            const forecastCard = document.createElement('div');
            forecastCard.className = 'forecast-card';
            const day = new Date(forecast.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
            const iconClass = getWeatherIcon(forecast.weather[0].id);
            const temp = `${Math.round(forecast.main.temp)}°C`;

            forecastCard.innerHTML = `
                <p>${day}</p>
                <i class="${iconClass}"></i>
                <p>${temp}</p>
            `;
            forecastCardsContainer.appendChild(forecastCard);
        });
    }

    function getWeatherIcon(weatherId) {
        if (weatherId >= 200 && weatherId < 300) return 'fas fa-bolt';
        if (weatherId >= 300 && weatherId < 400) return 'fas fa-cloud-rain';
        if (weatherId >= 500 && weatherId < 600) return 'fas fa-cloud-showers-heavy';
        if (weatherId >= 600 && weatherId < 700) return 'fas fa-snowflake';
        if (weatherId >= 700 && weatherId < 800) return 'fas fa-smog';
        if (weatherId === 800) return 'fas fa-sun';
        if (weatherId > 800) return 'fas fa-cloud';
        return 'fas fa-question';
    }

    getWeatherData('Bhopal');
});
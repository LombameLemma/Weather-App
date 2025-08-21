document.addEventListener('DOMContentLoaded', () => {
    // Select HTML elements
    const cityInput = document.getElementById('city-input');
    const searchButton = document.getElementById('search-button');
    const cityNameDisplay = document.getElementById('city-name');
    const weatherIcon = document.getElementById('weather-icon');
    const temperatureDisplay = document.getElementById('temperature');
    const descriptionDisplay = document.getElementById('description');
    const humidityDisplay = document.getElementById('humidity');
    const weatherDisplayContainer = document.querySelector('.weather-display');
    const errorMessageDisplay = document.getElementById('error-message');
    const loadingSpinner = document.getElementById('loading-spinner');

    // IMPORTANT: Replace with your actual OpenWeatherMap API Key
    // You can get one for free at https://openweathermap.org/api
    const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
    const showMessage = (element, message, duration = 3000) => {
        element.textContent = message;
        element.classList.remove('hidden');
        setTimeout(() => {
            element.classList.add('hidden');
            element.textContent = ''; // Clear message after hiding
        }, duration);
    };

    
    const hideAllDisplays = () => {
        weatherDisplayContainer.classList.add('hidden');
        errorMessageDisplay.classList.add('hidden');
        loadingSpinner.classList.add('hidden');
    };

    const fetchWeatherData = async (city, retries = 3, delay = 1000) => {
        hideAllDisplays();
        loadingSpinner.classList.remove('hidden'); // Show spinner

        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(apiUrl);

                if (!response.ok) {
                    if (response.status === 404) {
                        throw new Error('City not found. Please check the spelling.');
                    } else if (response.status === 401) {
                        throw new Error('API Key is invalid or missing. Please check your API key.');
                    } else {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                }

                const data = await response.json();
                loadingSpinner.classList.add('hidden'); // Hide spinner
                return data; // Return data on success
            } catch (error) {
                loadingSpinner.classList.add('hidden'); // Hide spinner on error
                if (i < retries - 1) {
                    // console.warn(`Attempt ${i + 1} failed: ${error.message}. Retrying in ${delay / 1000}s...`); // For debugging
                    await new Promise(res => setTimeout(res, delay));
                    delay *= 2; // Exponential backoff
                } else {
                    throw error; // Re-throw error after all retries
                }
            }
        }
    };

    /**
     * Updates the UI with weather data.
     * @param {object} data - The weather data object.
     */
    const updateWeatherUI = (data) => {
        cityNameDisplay.textContent = data.name;
        temperatureDisplay.textContent = `${Math.round(data.main.temp)}°C`;
        descriptionDisplay.textContent = data.weather[0].description;
        humidityDisplay.textContent = `Humidity: ${data.main.humidity}%`;
        
        // Construct icon URL
        const iconCode = data.weather[0].icon;
        weatherIcon.src = `http://openweathermap.org/img/wn/${iconCode}@2x.png`;
        weatherIcon.alt = data.weather[0].description;
        weatherIcon.classList.remove('hidden'); // Show icon

        weatherDisplayContainer.classList.remove('hidden'); // Show weather display
    };

    /**
     * Handles the search button click and 'Enter' key press in input.
     */
    const handleSearch = async () => {
        const city = cityInput.value.trim();
        if (city === '') {
            hideAllDisplays();
            showMessage(errorMessageDisplay, 'Please enter a city name.');
            return;
        }

        try {
            const weatherData = await fetchWeatherData(city);
            updateWeatherUI(weatherData);
            errorMessageDisplay.classList.add('hidden'); // Hide error if previous
        } catch (error) {
            hideAllDisplays();
            showMessage(errorMessageDisplay, error.message);
        }
    };

    // Event listeners
    searchButton.addEventListener('click', handleSearch);
    cityInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });

    // Optional: Fetch weather for a default city on load
    // handleSearch('London'); // Uncomment to load a default city on app startup
});

// API Configuration
const CONFIG = {
  API_KEY: "3fea40d70ccb3c459176a9d61b977c79", 
  BASE_URL: "https://api.openweathermap.org/data/2.5",
  ICON_URL: "https://openweathermap.org/img/wn",
};

// Application State Management
class WeatherApp {
  constructor() {
    this.currentWeather = null;
    this.favorites = this.loadFavorites();
    this.theme = this.loadTheme();

    document.body.setAttribute("data-theme", this.theme);

    this.init();
  }

  init() {
    this.bindEvents();
    this.applyTheme();
    this.renderFavorites();
  }

  bindEvents() {
    // Search functionality
    document
      .getElementById("search-btn")
      .addEventListener("click", () => this.handleSearch());
    document.getElementById("city-input").addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.handleSearch();
    });

    // Theme toggle
    document
      .getElementById("theme-toggle")
      .addEventListener("click", () => this.toggleTheme());

    // Event delegation for dynamic buttons
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest(".favorite-btn");
      const favCity = e.target.closest(".favorite-city");
      const removeBtn = e.target.closest(".remove-favorite");

      if (favBtn) {
        this.toggleFavorite();
      }

      if (favCity) {
        const city = favCity.textContent;
        this.searchWeather(city);
      }

      if (removeBtn) {
        e.stopPropagation();
        const city = removeBtn.dataset.city;
        this.removeFavorite(city);
      }
    });
  }

  async handleSearch() {
    const cityInput = document.getElementById("city-input");
    const city = cityInput.value.trim();

    if (!city) {
      this.showError("Please enter a city name");
      return;
    }

    await this.searchWeather(city);
    cityInput.value = "";
  }

  async searchWeather(city) {
    this.showLoading(true);
    this.hideError();

    try {
      const weather = await this.fetchWeather(city);
      this.currentWeather = weather;
      this.displayWeather(weather);
    } catch (error) {
      this.showError(error.message);
    } finally {
      this.showLoading(false);
    }
  }

  async fetchWeather(city) {
    const url = `${CONFIG.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${CONFIG.API_KEY}&units=metric`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        switch (response.status) {
          case 404:
            throw new Error(
              "City not found. Please check the spelling and try again.",
            );
          case 401:
            throw new Error(
              "API key invalid. Please check your configuration.",
            );
          case 429:
            throw new Error("Too many requests. Please try again in a moment.");
          default:
            throw new Error("Weather service temporarily unavailable.");
        }
      }

      const data = await response.json();

      return {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        timestamp: new Date().toLocaleString(),
      };
    } catch (error) {
      if (error.name === "TypeError") {
        throw new Error(
          "Network error. Please check your internet connection.",
        );
      }
      throw error;
    }
  }

  displayWeather(weather) {
    const weatherDisplay = document.getElementById("weather-display");
    const isFavorite = this.favorites.includes(weather.city);

    weatherDisplay.innerHTML = `
      <div class="weather-card">
        <div class="weather-header">
          <div class="location">
            <h2>${weather.city}, ${weather.country}</h2>
            <p class="timestamp">Updated: ${weather.timestamp}</p>
          </div>
          <button class="favorite-btn ${isFavorite ? "favorited" : ""}" title="${isFavorite ? "Remove from favorites" : "Add to favorites"}">
            ${isFavorite ? "❤️" : "🤍"}
          </button>
        </div>
        
        <div class="weather-main">
          <div class="temperature">
            <img src="${CONFIG.ICON_URL}/${weather.icon}@2x.png" alt="${weather.description}">
            <span class="temp">${weather.temperature}°C</span>
          </div>
          <div class="description">
            <p>${weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}</p>
            <p>Feels like ${weather.feelsLike}°C</p>
          </div>
        </div>
        
        <div class="weather-details">
          <div class="detail">
            <span class="label">Humidity</span>
            <span class="value">${weather.humidity}%</span>
          </div>
          <div class="detail">
            <span class="label">Wind Speed</span>
            <span class="value">${weather.windSpeed} m/s</span>
          </div>
        </div>
      </div>
    `;

    weatherDisplay.classList.remove("hidden");
  }

  toggleFavorite() {
    if (!this.currentWeather) return;

    const city = this.currentWeather.city.toLowerCase();

    const index = this.favorites.indexOf(city);

    if (index === -1) {
      this.favorites.push(city);
    } else {
      this.favorites.splice(index, 1);
    }

    this.saveFavorites();
    this.renderFavorites();
    this.displayWeather(this.currentWeather); // Refresh to update button state
  }

  removeFavorite(city) {
    const index = this.favorites.indexOf(city);
    if (index !== -1) {
      this.favorites.splice(index, 1);
      this.saveFavorites();
      this.renderFavorites();

      // Update current weather display if it's the removed favorite
      if (this.currentWeather && this.currentWeather.city === city) {
        this.displayWeather(this.currentWeather);
      }
    }
  }

  renderFavorites() {
    const favoritesList = document.getElementById("favorites-list");

    if (this.favorites.length === 0) {
      favoritesList.innerHTML =
        '<p class="no-favorites">No favorite cities yet. Add some by searching and clicking the heart icon!</p>';
      return;
    }

    favoritesList.innerHTML = this.favorites
      .map(
        (city) => `
      <div class="favorite-item">
        <button class="favorite-city">${city.charAt(0).toUpperCase() + city.slice(1)}</button>
        <button class="remove-favorite" data-city="${city}" title="Remove from favorites">×</button>
      </div>
    `,
      )
      .join("");
  }

  toggleTheme() {
    this.theme = this.theme === "light" ? "dark" : "light";
    this.applyTheme();
    this.saveTheme();
  }

  applyTheme() {
    document.body.setAttribute("data-theme", this.theme);
    const themeToggle = document.getElementById("theme-toggle");
    themeToggle.textContent = this.theme === "light" ? "🌙" : "☀️";
  }

  showLoading(show) {
    const loading = document.getElementById("loading");
    loading.classList.toggle("hidden", !show);
  }

  showError(message) {
    const errorDiv = document.getElementById("error");
    errorDiv.textContent = message;
    errorDiv.classList.remove("hidden");

    // Auto-hide error after 5 seconds
    setTimeout(() => this.hideError(), 5000);
  }

  hideError() {
    document.getElementById("error").classList.add("hidden");
  }

  // Local Storage methods
  loadFavorites() {
    try {
      const saved = localStorage.getItem("weatherApp_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.warn("Error loading favorites:", error);
      return [];
    }
  }

  saveFavorites() {
    try {
      localStorage.setItem(
        "weatherApp_favorites",
        JSON.stringify(this.favorites),
      );
    } catch (error) {
      console.warn("Error saving favorites:", error);
    }
  }

  loadTheme() {
    return localStorage.getItem("weatherApp_theme") || "light";
  }

  saveTheme() {
    localStorage.setItem("weatherApp_theme", this.theme);
  }
}

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  new WeatherApp();
});

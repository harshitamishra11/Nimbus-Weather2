const API_KEY = "a06b56d1b90e5b00e737734e461b74c6";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", () => {
    fetchWeather(cityInput.value);
});

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        fetchWeather(cityInput.value);
    }
});

window.onload = () => {
    fetchWeather("Delhi");
};

async function fetchWeather(city) {
    if (!city.trim()) {
        alert("Please enter a city name");
        return;
    }

    showLoader(true);
    showError(false);

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        displayWeather(data);
        fetchForecast(city);

    } catch (err) {
        document.getElementById("error").innerText = err.message;
        showError(true);
    } finally {
        showLoader(false);
    }
}

function displayWeather(data) {
    const card = document.getElementById("weather-card");

    card.innerHTML = `
        <h2>${data.name}, ${data.sys.country}</h2>

        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="Weather icon">

        <p style="text-transform:capitalize">
            ${data.weather[0].description}
        </p>

        <h1>${Math.round(data.main.temp)}°C</h1>

        <p>💧 Humidity: ${data.main.humidity}%</p>
        <p>🌬 Wind: ${data.wind.speed} m/s</p>
        <p>🌡 Feels Like: ${Math.round(data.main.feels_like)}°C</p>
    `;

    card.classList.remove("hidden");
    setBackground(data.weather[0].main);
}

async function fetchForecast(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        const daily = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        const forecast = document.getElementById("forecast");

        forecast.innerHTML = daily.map(day => `
            <div class="forecast-card">
                <span>${new Date(day.dt_txt).toLocaleDateString("en-US", { weekday: "short" })}</span>

                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="Forecast icon">

                <span>${Math.round(day.main.temp_max)}° / ${Math.round(day.main.temp_min)}°</span>
            </div>
        `).join("");

        forecast.classList.remove("hidden");

    } catch (err) {
        console.error(err);
    }
}

function setBackground(weather) {
    const colors = {
        Clear: "linear-gradient(135deg,#ff9a00,#ff6a00)",
        Clouds: "linear-gradient(135deg,#8e9eab,#eef2f3)",
        Rain: "linear-gradient(135deg,#1e3c72,#2a5298)",
        Snow: "linear-gradient(135deg,#d7d2cc,#304352)",
        Thunderstorm: "linear-gradient(135deg,#232526,#414345)"
    };

    document.body.style.background =
        colors[weather] ||
        "linear-gradient(135deg,#0f2027,#203a43,#2c5364)";
}

function showLoader(show) {
    document.getElementById("loader").classList.toggle("hidden", !show);
}

function showError(show) {
    document.getElementById("error").classList.toggle("hidden", !show);
}
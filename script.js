const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}

const cityInput = document.getElementById("cityInput");
const statusElement = document.getElementById("status");
const searchButton = document.querySelector(".search-box button");

const weatherDescriptions = {
    0: ["Ясно", "☀️"],
    1: ["Преимущественно ясно", "🌤️"],
    2: ["Переменная облачность", "⛅"],
    3: ["Облачно", "☁️"],
    45: ["Туман", "🌫️"],
    48: ["Туман", "🌫️"],
    51: ["Морось", "🌦️"],
    53: ["Морось", "🌦️"],
    55: ["Сильная морось", "🌧️"],
    56: ["Ледяная морось", "🌧️"],
    57: ["Ледяная морось", "🌧️"],
    61: ["Небольшой дождь", "🌧️"],
    63: ["Дождь", "🌧️"],
    65: ["Сильный дождь", "🌧️"],
    66: ["Ледяной дождь", "🌧️"],
    67: ["Ледяной дождь", "🌧️"],
    71: ["Небольшой снег", "🌨️"],
    73: ["Снег", "❄️"],
    75: ["Сильный снег", "❄️"],
    77: ["Снежные зёрна", "🌨️"],
    80: ["Ливень", "🌧️"],
    81: ["Ливень", "🌧️"],
    82: ["Сильный ливень", "⛈️"],
    85: ["Снегопад", "🌨️"],
    86: ["Сильный снегопад", "❄️"],
    95: ["Гроза", "⛈️"],
    96: ["Гроза с градом", "⛈️"],
    99: ["Сильная гроза с градом", "⛈️"]
};

function getWeatherInfo(code) {
    return weatherDescriptions[code] || ["Нет описания", "🌡️"];
}

function formatTemperature(value) {
    return `${Math.round(value)}°`;
}

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        statusElement.textContent = "Введите название города.";
        return;
    }

    searchButton.disabled = true;
    statusElement.textContent = "Ищем населённый пункт...";

    try {

        // Ищем координаты
        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?" +
            new URLSearchParams({
                name: city,
                count: "1",
                language: "ru",
                format: "json"
            });

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Ошибка поиска города");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results?.length) {
            throw new Error("Населённый пункт не найден");
        }

        const location = geoData.results[0];

        const lat = location.latitude;
        const lon = location.longitude;

        statusElement.textContent = "Загружаем погоду...";

        // Получаем погоду
        const weatherURL =
            "https://api.open-meteo.com/v1/forecast?" +
            new URLSearchParams({
                latitude: lat,
                longitude: lon,
                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "weather_code",
                    "wind_speed_10m"
                ].join(","),
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min"
                ].join(","),
                timezone: "auto",
                forecast_days: "7"
            });

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Не удалось получить погоду");
        }

        const data = await weatherResponse.json();

        const current = data.current;

        // Название города
        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country || ""}`;

        // Температура
        document.getElementById("temperature").textContent =
            formatTemperature(current.temperature_2m);

        // Описание
        const [description, icon] =
            getWeatherInfo(current.weather_code);

        document.getElementById("description").textContent =
            description;

        document.getElementById("weatherIcon").textContent =
            icon;

        // Показатели
        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " км/ч";

        document.getElementById("feels").textContent =
            formatTemperature(current.apparent_temperature);

        // Прогноз
        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        for (let i = 0; i < data.daily.time.length; i++) {

            const [year, month, day] =
                data.daily.time[i].split("-").map(Number);

            const date = new Date(year, month - 1, day);

            const dayName = date.toLocaleDateString("ru-RU", {
                weekday: "short"
            });

            const [, dayIcon] =
                getWeatherInfo(data.daily.weather_code[i]);

            const maxTemp =
                formatTemperature(data.daily.temperature_2m_max[i]);

            const minTemp =
                formatTemperature(data.daily.temperature_2m_min[i]);

            const card = document.createElement("div");
            card.className = "forecast-day";

            const dayElement = document.createElement("p");
            dayElement.textContent = dayName;

            const iconElement = document.createElement("span");
            iconElement.textContent = dayIcon;

            const tempElement = document.createElement("h4");
            tempElement.textContent = maxTemp;

            const minElement = document.createElement("small");
            minElement.textContent = minTemp;

            card.append(
                dayElement,
                iconElement,
                tempElement,
                minElement
            );

            forecast.appendChild(card);
        }

        statusElement.textContent = "";

    } catch (error) {

        statusElement.textContent =
            "❌ " + error.message;

    } finally {
        searchButton.disabled = false;
    }
}

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Загружаем Москву при запуске
cityInput.value = "Москва";
getWeather();
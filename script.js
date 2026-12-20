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

let weatherData = null;
let currentCity = "";
let selectedDay = -1;

// Показываем выбранный день
function showDay(index) {

    if (!weatherData) return;

    const daily = weatherData.daily;

    if (index < 0 || index >= daily.time.length) return;

    selectedDay = index;

    const dateString = daily.time[index];

    const [year, month, day] = dateString
        .split("-")
        .map(Number);

    const date = new Date(year, month - 1, day);

    const formattedDate = date.toLocaleDateString(
        "ru-RU",
        {
            weekday: "long",
            day: "numeric",
            month: "long"
        }
    );

    // Показываем дату
    document.getElementById("selectedDate").textContent =
        formattedDate;

    // Название города
    document.getElementById("cityName").textContent =
        currentCity;

    // Температура
    const maxTemp = daily.temperature_2m_max[index];
    const minTemp = daily.temperature_2m_min[index];

    document.getElementById("temperature").textContent =
        formatTemperature(maxTemp);

    // Описание погоды
    const code = daily.weather_code[index];

    const [description, icon] = getWeatherInfo(code);

    document.getElementById("description").textContent =
        `${description} • от ${formatTemperature(minTemp)} до ${formatTemperature(maxTemp)}`;

    document.getElementById("weatherIcon").textContent =
        icon;

    // Вероятность осадков
    document.getElementById("humidityLabel").textContent =
        "Вероятность осадков";

    document.getElementById("humidity").textContent =
        daily.precipitation_probability_max[index] + "%";

    // Скорость ветра
    document.getElementById("windLabel").textContent =
        "Макс. ветер";

    document.getElementById("wind").textContent =
        daily.wind_speed_10m_max[index] + " км/ч";

    // Ощущаемая температура
    document.getElementById("feels").textContent =
        formatTemperature(
            daily.apparent_temperature_max[index]
        );

    // Показываем кнопку назад
    document.getElementById("backButton").style.display =
        "inline-block";

    updateActiveCard();
}


// Возвращаем текущую погоду
function showCurrentWeather() {

    if (!weatherData) return;

    selectedDay = -1;

    const current = weatherData.current;

    document.getElementById("cityName").textContent =
        currentCity;

    document.getElementById("selectedDate").textContent =
        "Сейчас";

    document.getElementById("temperature").textContent =
        formatTemperature(current.temperature_2m);

    const [description, icon] =
        getWeatherInfo(current.weather_code);

    document.getElementById("description").textContent =
        description;

    document.getElementById("weatherIcon").textContent =
        icon;

    document.getElementById("humidityLabel").textContent =
        "Влажность";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windLabel").textContent =
        "Ветер";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " км/ч";

    document.getElementById("feels").textContent =
        formatTemperature(current.apparent_temperature);

    document.getElementById("backButton").style.display =
        "none";

    updateActiveCard();
}


// Подсветка выбранного дня
function updateActiveCard() {

    const cards = document.querySelectorAll(".forecast-day");

    cards.forEach((card, index) => {

        if (index === selectedDay) {
            card.classList.add("active");
            card.setAttribute("aria-pressed", "true");
        } else {
            card.classList.remove("active");
            card.setAttribute("aria-pressed", "false");
        }

    });
}


// Создаём карточки прогноза
function createForecast() {

    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    const daily = weatherData.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const [year, month, day] = daily.time[i]
            .split("-")
            .map(Number);

        const date = new Date(year, month - 1, day);

        const dayName = date.toLocaleDateString(
            "ru-RU",
            { weekday: "short" }
        );

        const [, icon] = getWeatherInfo(
            daily.weather_code[i]
        );

        const maxTemp = formatTemperature(
            daily.temperature_2m_max[i]
        );

        const minTemp = formatTemperature(
            daily.temperature_2m_min[i]
        );

        const card = document.createElement("button");

        card.type = "button";
        card.className = "forecast-day";

        const dayElement = document.createElement("p");
        dayElement.textContent = dayName;

        const iconElement = document.createElement("span");
        iconElement.textContent = icon;

        const maxElement = document.createElement("h4");
        maxElement.textContent = maxTemp;

        const minElement = document.createElement("small");
        minElement.textContent = minTemp;

        card.append(
            dayElement,
            iconElement,
            maxElement,
            minElement
        );

        // Нажатие на карточку
        card.addEventListener("click", () => {
            showDay(i);
        });

        forecast.appendChild(card);
    }
}


// Получение погоды
async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        statusElement.textContent =
            "Введите название населённого пункта.";
        return;
    }

    searchButton.disabled = true;

    statusElement.textContent =
        "Загрузка погоды...";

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

        // Получаем прогноз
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
                    "temperature_2m_min",
                    "apparent_temperature_max",
                    "precipitation_probability_max",
                    "wind_speed_10m_max"
                ].join(","),

                timezone: "auto",
                forecast_days: "7"

            });

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Ошибка получения прогноза");
        }

        const data = await response.json();

        // Сохраняем данные
        weatherData = data;

        currentCity = [
            location.name,
            location.country
        ].filter(Boolean).join(", ");

        // Создаём интерактивные карточки
        createForecast();

        // Показываем текущую погоду
        showCurrentWeather();

        statusElement.textContent = "";

    } catch (error) {

        statusElement.textContent =
            "❌ " + error.message;

    } finally {

        searchButton.disabled = false;

    }
}


// Поиск по Enter
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});


// Начальная загрузка Москвы
cityInput.value = "Москва";

getWeather();
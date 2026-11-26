// Open-Meteo is a free weather API, no API key required.
// First we find the city coordinates (geocoding), then fetch the current weather.
// https://open-meteo.com
export const weatherApiClient = {
    geocodingUrl: "https://geocoding-api.open-meteo.com/v1/search",
    forecastUrl: "https://api.open-meteo.com/v1/forecast",

    async getCurrentWeather(city) {
        const geoResponse = await fetch(`${this.geocodingUrl}?name=${encodeURIComponent(city)}&count=1&language=ru`);

        if (!geoResponse.ok) {
            throw new Error(`Geocoding ${geoResponse.status}`);
        }

        const geoData = await geoResponse.json();
        const place = geoData.results?.[0];

        if (!place) return null;

        const weatherResponse = await fetch(
            `${this.forecastUrl}?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,wind_speed_10m`,
        );

        if (!weatherResponse.ok) {
            throw new Error(`Forecast ${weatherResponse.status}`);
        }

        const weatherData = await weatherResponse.json();

        return {
            city: place.name,
            country: place.country,
            temperature: weatherData.current.temperature_2m,
            windSpeed: weatherData.current.wind_speed_10m,
        };
    },
};

import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {weatherApiClient} from "../adapters/weather-api-client.mjs";

export const getWeatherUseCase = {
    askCityText: "Напишите город, например: Москва",

    async execute({chatId, city}) {
        if (!city) {
            await telegramApiClient.sendMessage(chatId, this.askCityText);
            return;
        }

        try {
            const weather = await weatherApiClient.getCurrentWeather(city);

            if (!weather) {
                await telegramApiClient.sendMessage(chatId, `Не нашёл город «${city}».`);
                return;
            }

            await telegramApiClient.sendMessage(
                chatId,
                `🌤 ${weather.city}, ${weather.country}\n` +
                `Температура: ${weather.temperature}°C\n` +
                `Ветер: ${weather.windSpeed} км/ч`,
            );
        } catch (error) {
            console.error("weather:", error.message);
            await telegramApiClient.sendMessage(chatId, "Не удалось получить погоду, попробуйте позже.");
        }
    },
};

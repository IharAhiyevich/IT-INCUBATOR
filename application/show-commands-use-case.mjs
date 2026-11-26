import {telegramApiClient} from "../adapters/telegram-api-client.mjs";

export const showCommandsUseCase = {
    commandsText: [
        "что я умею:",
        "/start — приветствие",
        "/convert 100 USD EUR — конвертация валюты",
        "/weather Москва — погода в городе",
        "/joke — случайная шутка (можно с категорией: /joke programming)",
        "/dog — случайное фото собаки",
    ].join("\n"),

    async execute({chatId}) {
        await telegramApiClient.sendMessage(chatId, this.commandsText);
    },
};

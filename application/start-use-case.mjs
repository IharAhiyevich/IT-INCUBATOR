import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {showCommandsUseCase} from "./show-commands-use-case.mjs";

export const startUseCase = {
    async execute({chatId}) {
        await telegramApiClient.sendMessage(chatId, "👋 Привет! Я бот-помощник из домашнего задания.");
        await showCommandsUseCase.execute({chatId});
    },
};

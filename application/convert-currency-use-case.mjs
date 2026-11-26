import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {frankfurterApiClient} from "../adapters/frankfurter-api-client.mjs";

export const convertCurrencyUseCase = {
    usageText: "Формат: /convert 100 USD EUR",
    askInputText: "Напишите сумму и валюты, например: 100 USD EUR",

    async execute({chatId, amount, from, to}) {
        if (!amount) {
            await telegramApiClient.sendMessage(chatId, this.askInputText);
            return;
        }

        const value = Number(amount.replace(",", "."));

        if (!from || !to || !Number.isFinite(value) || value <= 0) {
            await telegramApiClient.sendMessage(chatId, this.usageText);
            return;
        }

        const fromCode = from.toUpperCase();
        const toCode = to.toUpperCase();

        try {
            const result = await frankfurterApiClient.convert(value, fromCode, toCode);
            await telegramApiClient.sendMessage(chatId, `💱 ${value} ${fromCode} = ${result} ${toCode}`);
        } catch (error) {
            console.error("convert:", error.message);
            await telegramApiClient.sendMessage(chatId, `Не удалось конвертировать ${fromCode} → ${toCode}. Проверьте коды валют.`);
        }
    },
};

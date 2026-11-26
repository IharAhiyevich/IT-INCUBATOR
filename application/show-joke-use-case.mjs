import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {jokeApiClient} from "../adapters/joke-api-client.mjs";

export const showJokeUseCase = {
    async execute({chatId, category}) {
        // Without an argument we take a joke from any category.
        // The category is matched case-insensitively: "programming" -> "Programming".
        const apiCategory = category
            ? jokeApiClient.categories.find((name) => name.toLowerCase() === category.toLowerCase())
            : "Any";

        if (!apiCategory) {
            await telegramApiClient.sendMessage(
                chatId,
                `Не знаю категорию «${category}».\n` +
                `Доступные: ${jokeApiClient.categories.join(", ")}.\n` +
                "Например: /joke programming",
            );
            return;
        }

        try {
            const joke = await jokeApiClient.getRandomJoke(apiCategory);
            const text = joke.type === "twopart"
                ? `${joke.setup}\n\n${joke.delivery}`
                : joke.joke;

            await telegramApiClient.sendMessage(chatId, `😄 ${joke.category}\n\n${text}`);
        } catch (error) {
            console.error("joke:", error.message);
            await telegramApiClient.sendMessage(chatId, "Не удалось получить шутку, попробуйте позже.");
        }
    },
};

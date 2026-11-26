import {telegramApiClient} from "../adapters/telegram-api-client.mjs";
import {dogApiClient} from "../adapters/dog-api-client.mjs";

export const showDogUseCase = {
    async execute({chatId}) {
        try {
            const dog = await dogApiClient.getRandomDog();
            // "hound-afghan" -> "hound afghan"
            const caption = dog.breed ? `🐶 ${dog.breed.replaceAll("-", " ")}` : "🐶";

            await telegramApiClient.sendPhoto(chatId, dog.imageUrl, caption);
        } catch (error) {
            // Covers both Dog CEO errors and Telegram failing to send the photo
            console.error("dog:", error.message);
            await telegramApiClient.sendMessage(chatId, "Не удалось получить фото собаки, попробуйте позже.");
        }
    },
};

import {startUseCase} from "../application/start-use-case.mjs";
import {convertCurrencyUseCase} from "../application/convert-currency-use-case.mjs";
import {getWeatherUseCase} from "../application/get-weather-use-case.mjs";
import {showCommandsUseCase} from "../application/show-commands-use-case.mjs";
import {showJokeUseCase} from "../application/show-joke-use-case.mjs";
import {showDogUseCase} from "../application/show-dog-use-case.mjs";

// Commands that require arguments. If such a command arrives without them
// (e.g. the user tapped /weather in the command list), we remember it
// and treat the next message without "/" as its arguments.
const COMMANDS_WITH_ARGS = new Set(["/convert", "/weather"]);

// chatId -> command waiting for arguments. Kept in process memory.
const pendingCommands = new Map();

// Splits the message text into a command and arguments and calls the matching use case.
// "/convert 100 USD EUR" -> command "/convert", args ["100", "USD", "EUR"]
export const telegramMessageRouter = {
    async route({chatId, text}) {
        const words = text.trim().split(/\s+/);
        let command;
        let args;

        if (words[0].startsWith("/")) {
            // In group chats a command may arrive as /start@my_bot
            command = words[0].split("@")[0].toLowerCase();
            args = words.slice(1);
            pendingCommands.delete(chatId);
        } else if (pendingCommands.has(chatId)) {
            command = pendingCommands.get(chatId);
            args = words;
            pendingCommands.delete(chatId);
        } else {
            return showCommandsUseCase.execute({chatId});
        }

        if (COMMANDS_WITH_ARGS.has(command) && args.length === 0) {
            pendingCommands.set(chatId, command);
        }

        switch (command) {
            case "/start":
                return startUseCase.execute({chatId});

            case "/convert":
                return convertCurrencyUseCase.execute({
                    chatId,
                    amount: args[0],
                    from: args[1],
                    to: args[2],
                });

            case "/weather":
                return getWeatherUseCase.execute({
                    chatId,
                    city: args.join(" "),
                });

            // The category is optional: /joke or /joke programming
            case "/joke":
                return showJokeUseCase.execute({
                    chatId,
                    category: args[0],
                });

            case "/dog":
                return showDogUseCase.execute({chatId});

            default:
                return showCommandsUseCase.execute({chatId});
        }
    },
};

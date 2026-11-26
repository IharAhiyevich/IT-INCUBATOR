import {startUseCase} from "../application/start-use-case.mjs";
import {convertCurrencyUseCase} from "../application/convert-currency-use-case.mjs";
import {getWeatherUseCase} from "../application/get-weather-use-case.mjs";
import {showCommandsUseCase} from "../application/show-commands-use-case.mjs";

// Команды, которые требуют аргументов. Если такая команда пришла без них
// (например, пользователь нажал на /weather в списке команд), запоминаем её
// и следующее сообщение без "/" считаем её аргументами.
const COMMANDS_WITH_ARGS = new Set(["/convert", "/weather"]);

// chatId -> команда, ожидающая аргументы. Хранится в памяти процесса.
const pendingCommands = new Map();

// Разбирает текст сообщения на команду и аргументы и вызывает нужный use case.
// "/convert 100 USD EUR" -> command "/convert", args ["100", "USD", "EUR"]
export const telegramMessageRouter = {
    async route({chatId, text}) {
        const words = text.trim().split(/\s+/);
        let command;
        let args;

        if (words[0].startsWith("/")) {
            // В группах команда может прийти как /start@my_bot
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

            default:
                return showCommandsUseCase.execute({chatId});
        }
    },
};

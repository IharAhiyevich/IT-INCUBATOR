# Telegram-бот: /start, /convert, /weather, /joke, /dog (Hono + webhook)

Бот разделён на три слоя. Зависимости идут только сверху вниз:
`presentation` → `application` → `adapters`.
Фреймворк (Hono) подключается только в `presentation`; `application` и `adapters` от него не зависят.

## presentation/
Primary (driving) адаптеры: то, что «пинает» приложение (Hono через HTTP).
- `presentation/http-app.mjs` — `httpApp` (Hono): подключает роутеры через `route`, 404 в `notFound`.
- `presentation/telegram-webhook-router.mjs` — смонтирован на `/telegram`, адрес `POST /telegram/webhook`:
  проверяет заголовок `X-Telegram-Bot-Api-Secret-Token` (иначе 401), пропускает апдейты без текста,
  маппит `update` → `{chatId, text}` и передаёт в `telegramMessageRouter`.
- `presentation/telegram-message-router.mjs` — `telegramMessageRouter.route({chatId, text})`:
  разбирает команду и аргументы и вызывает нужный use case. Неизвестная команда → `showCommandsUseCase`.
- Бизнес-логику сюда не кладём.

## application/
Use case'ы — бизнес-логика. Получают простые данные, а не «сырой» объект Telegram.
- `start-use-case.mjs` — `startUseCase`: приветствие + список команд.
- `show-commands-use-case.mjs` — `showCommandsUseCase`: подсказка со списком команд.
- `convert-currency-use-case.mjs` — `convertCurrencyUseCase.execute({chatId, amount, from, to})`.
- `get-weather-use-case.mjs` — `getWeatherUseCase.execute({chatId, city})`.
- `show-joke-use-case.mjs` — `showJokeUseCase.execute({chatId, category})`: категория необязательна,
  проверяется по `jokeApiClient.categories` без учёта регистра.
- `show-dog-use-case.mjs` — `showDogUseCase.execute({chatId})`: фото через `sendPhoto`, порода в подписи;
  при любой ошибке (Dog CEO или Telegram) — текстовое сообщение.
- Новая команда = новый use case + строка в `telegramMessageRouter` + строка в `showCommandsUseCase`.

## adapters/
Secondary (driven) адаптеры: низкоуровневая работа с внешними API (URL, query, JSON).
- `telegram-api-client.mjs` — `telegramApiClient`: `sendMessage`, `sendPhoto` (бросает ошибку, если `ok: false`), `setWebhook`.
- `frankfurter-api-client.mjs` — `frankfurterApiClient.convert(amount, from, to)` (api.frankfurter.dev).
- `weather-api-client.mjs` — `weatherApiClient.getCurrentWeather(city)` (Open-Meteo, geocoding + forecast).
- `joke-api-client.mjs` — `jokeApiClient.getRandomJoke(category)` (v2.jokeapi.dev, `safe-mode`):
  возвращает `{category, type, joke}` или `{category, type, setup, delivery}`; на не-2xx и `error: true` бросает ошибку.
- `dog-api-client.mjs` — `dogApiClient.getRandomDog()` (dog.ceo): возвращает `{imageUrl, breed}`;
  на не-2xx и `status !== "success"` бросает ошибку.

## Секреты
`TELEGRAM_TOKEN` и `WEBHOOK_SECRET` — в `token.mjs` в корне проекта. Файл в `.gitignore`, не коммитить.

## Запуск
Node 22 (`nvm use`). Сначала `npm run tunnel`, адрес `https://...trycloudflare.com` подставить в `index.mjs`, затем `npm start`.

# home_bot

Telegram-бот на Hono (webhook) с командами:

| Команда | Что делает | API |
|---|---|---|
| `/start` | приветствие и список команд | — |
| `/convert 100 USD EUR` | конвертация валюты | [Frankfurter](https://frankfurter.dev) |
| `/weather Москва` | текущая погода в городе | [Open-Meteo](https://open-meteo.com) |
| `/joke [категория]` | случайная шутка | [JokeAPI](https://v2.jokeapi.dev) |

## /joke

- `/joke` — шутка из любой категории (`Any`).
- `/joke programming` — шутка из категории. Регистр не важен.
  Доступные категории: `Any`, `Misc`, `Programming`, `Pun`, `Spooky`, `Christmas`
  (`Dark` не поддерживается: в режиме `safe-mode` JokeAPI её не отдаёт).
- Неизвестная категория (`/joke abracadabra`) — бот отвечает, что такой категории нет, и показывает список доступных.
- Если JokeAPI недоступен (не 2xx, ошибка сети или `error: true` в ответе), бот пишет «Не удалось получить шутку, попробуйте позже.»
- Поддерживаются оба вида шуток: `single` (поле `joke`) и `twopart` (`setup` + `delivery`).

### Скриншот

![Диалог с ботом: /joke и /joke programming](docs/joke-screenshot.png)

## Архитектура

`presentation` → `application` → `adapters`, подробнее в [CLAUDE.md](CLAUDE.md).

## Запуск

1. Node 22: `nvm use`, затем `npm install`.
2. Создать `token.mjs` в корне (файл в `.gitignore`):
   ```js
   export const TELEGRAM_TOKEN = "...";
   export const WEBHOOK_SECRET = "...";
   ```
3. `npm run tunnel` и подставить адрес `https://...trycloudflare.com` в `index.mjs`.
4. `npm start`.

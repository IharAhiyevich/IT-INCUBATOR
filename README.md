# home_bot

Telegram-бот на Hono (webhook) с командами:

| Команда | Что делает | API |
|---|---|---|
| `/start` | приветствие и список команд | — |
| `/convert 100 USD EUR` | конвертация валюты | [Frankfurter](https://frankfurter.dev) |
| `/weather Москва` | текущая погода в городе | [Open-Meteo](https://open-meteo.com) |
| `/joke [категория]` | случайная шутка | [JokeAPI](https://v2.jokeapi.dev) |
| `/dog` | случайное фото собаки | [Dog CEO](https://dog.ceo/dog-api/) |

## /joke

- `/joke` — шутка из любой категории (`Any`).
- `/joke programming` — шутка из категории. Регистр не важен.
  Доступные категории: `Any`, `Misc`, `Programming`, `Pun`, `Spooky`, `Christmas`
  (`Dark` не поддерживается: в режиме `safe-mode` JokeAPI её не отдаёт).
- Неизвестная категория (`/joke abracadabra`) — бот отвечает, что такой категории нет, и показывает список доступных.
- Если JokeAPI недоступен (не 2xx, ошибка сети или `error: true` в ответе), бот пишет «Не удалось получить шутку, попробуйте позже.»
- Поддерживаются оба вида шуток: `single` (поле `joke`) и `twopart` (`setup` + `delivery`).

### Скриншот

![Диалог с ботом: /joke home (неизвестная категория), Hi (список команд), /joke Any и /joke misc](docs/joke-screenshot.png)

## /dog

- Бот берёт ссылку на случайное фото из Dog CEO (поле `message`) и отправляет именно фото
  методом Telegram `sendPhoto`: Telegram сам скачивает картинку по ссылке.
- В подписи — порода, её бот достаёт из ссылки (`.../breeds/hound-afghan/...` → «hound afghan»).
- Если Dog CEO недоступен (не 2xx, ошибка сети или `status` не `success`) или Telegram не смог отправить фото,
  бот пишет «Не удалось получить фото собаки, попробуйте позже.»

## Архитектура

`presentation` → `application` → `adapters`, подробнее в [CLAUDE.md](CLAUDE.md).

### C4-диаграммы

Исходники — в [docs/c4](docs/c4), рядом лежат сгенерированные SVG.

**1. Контекст** ([01-context.puml](docs/c4/01-context.puml)): бот как одна система, пользователь и внешние API.

![C4: системный контекст home_bot](docs/c4/01-context.svg)

**2. Контейнеры** ([02-container.puml](docs/c4/02-container.puml)): Cloudflare Tunnel и Node.js-приложение.

![C4: контейнеры home_bot](docs/c4/02-container.svg)

**3. Компоненты** ([03-component.puml](docs/c4/03-component.puml)): слои `presentation` → `application` → `adapters`
внутри приложения. Компоненты команды `/joke` выделены зелёным, команды `/dog` — фиолетовым.

![C4: компоненты бот-приложения](docs/c4/03-component.svg)

Перегенерировать SVG (нужна Java, Graphviz не нужен):

```bash
java -jar plantuml.jar -charset UTF-8 -tsvg docs/c4/*.puml
```

## Запуск

1. Node 22: `nvm use`, затем `npm install`.
2. Создать `token.mjs` в корне (файл в `.gitignore`):
   ```js
   export const TELEGRAM_TOKEN = "...";
   export const WEBHOOK_SECRET = "...";
   ```
3. `npm run tunnel` и подставить адрес `https://...trycloudflare.com` в `index.mjs`.
4. `npm start`.

import {Hono} from "hono";
import {WEBHOOK_SECRET} from "../token.mjs";
import {telegramMessageRouter} from "./telegram-message-router.mjs";

// Mounted under /telegram in httpApp, so this route is POST /telegram/webhook
export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
    if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
        return c.json({message: "Unauthorized"}, 401);
    }

    const update = await c.req.json();

    // console.log("webhook:", JSON.stringify(update, null, 2));

    // Skip reactions, stickers, voice messages, etc.: we only reply to text
    if (!update.message?.text) return c.json({});

    await telegramMessageRouter.route({
        chatId: update.message.chat.id,
        text: update.message.text,
    });

    return c.json({});
});

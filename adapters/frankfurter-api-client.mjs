// Frankfurter is a free currency exchange rates API (ECB data), no API key required.
// https://frankfurter.dev
export const frankfurterApiClient = {
    baseUrl: "https://api.frankfurter.dev/v1",

    async convert(amount, from, to) {
        const response = await fetch(`${this.baseUrl}/latest?amount=${amount}&from=${from}&to=${to}`);

        if (!response.ok) {
            throw new Error(`Frankfurter ${response.status}`);
        }

        const data = await response.json();
        return data.rates[to];
    },
};

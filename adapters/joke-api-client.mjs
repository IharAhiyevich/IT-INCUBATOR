// JokeAPI is a free jokes API, no API key required.
// https://v2.jokeapi.dev
export const jokeApiClient = {
    baseUrl: "https://v2.jokeapi.dev/joke",

    // "Dark" is left out: with safe-mode it never returns a joke.
    categories: ["Any", "Misc", "Programming", "Pun", "Spooky", "Christmas"],

    // Returns {category, type: "single", joke} or {category, type: "twopart", setup, delivery}.
    async getRandomJoke(category = "Any") {
        const response = await fetch(`${this.baseUrl}/${encodeURIComponent(category)}?safe-mode`);

        if (!response.ok) {
            throw new Error(`JokeAPI ${response.status}`);
        }

        const data = await response.json();

        // JokeAPI reports errors (e.g. unknown category) with error: true in the body
        if (data.error) {
            throw new Error(`JokeAPI: ${data.message}`);
        }

        if (data.type === "twopart") {
            return {category: data.category, type: "twopart", setup: data.setup, delivery: data.delivery};
        }

        return {category: data.category, type: "single", joke: data.joke};
    },
};

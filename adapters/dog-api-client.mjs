// Dog CEO is a free API with random dog photos, no API key required.
// https://dog.ceo/dog-api/
export const dogApiClient = {
    baseUrl: "https://dog.ceo/api",

    // Returns {imageUrl, breed}. The breed is taken from the image URL:
    // https://images.dog.ceo/breeds/hound-afghan/n02088094_1003.jpg -> "hound-afghan"
    async getRandomDog() {
        const response = await fetch(`${this.baseUrl}/breeds/image/random`);

        if (!response.ok) {
            throw new Error(`Dog CEO ${response.status}`);
        }

        const data = await response.json();

        if (data.status !== "success") {
            throw new Error(`Dog CEO: ${data.message}`);
        }

        const breed = data.message.match(/\/breeds\/([^/]+)\//)?.[1] ?? null;
        return {imageUrl: data.message, breed};
    },
};

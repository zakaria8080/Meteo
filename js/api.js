
// récupérer les plantes

export async function getPlants() {
    let response = await fetch("./https://raw.githubusercontent.com/zakaria8080/Meteo/main/plants/plants.json");

    if (!response.ok) {
        throw new Error("Erreur de chargement des plantes");
    }

    let plants = await response.json();

    return plants;
}


// récupérer la météo

export async function getWeather(city) {
    const placeUrl = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(city)
        + "&count=1&language=fr&format=json";

    const placeResponse = await fetch(placeUrl);

    if (!placeResponse.ok) {
        throw new Error("network");
    }

    const placeData = await placeResponse.json();

    if (!placeData.results || placeData.results.length === 0) {
        throw new Error("city");
    }

    const place = placeData.results[0];

    const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude="
        + place.latitude
        + "&longitude="
        + place.longitude
        + "&current=temperature_2m,precipitation,wind_speed_10m";

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
        throw new Error("network");
    }

    const weatherData = await weatherResponse.json();

    return {
        place: place,
        current: weatherData.current
    };
}


// conseils selon la météo

export function getPlantAdvice(current) {

    if (current.precipitation > 0) {
        return "Pluie : réduisez l'arrosage.";
    }

    if (current.temperature_2m >= 30) {
        return "Chaleur : surveillez l'hydratation.";
    }

    return "Normal : vérifiez le sol avant d'arroser.";
}

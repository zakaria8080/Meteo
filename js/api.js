// Charge l'inventaire du fichier JSON.
export async function getPlants() {
    const res = await fetch("./plants/plants.json");

    if (!res.ok) {
        throw new Error("plants.json introuvable");
    }

    const data = await res.json();
    return data.plants;
}

// Cherche la ville et sa météo .
export async function getMeteo(city) {
    const geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(city)
        + "&count=1&language=fr&format=json";
    const geoRes = await fetch(geoUrl);

    if (!geoRes.ok) throw new Error("reseau");

    const places = await geoRes.json();

    if (!places.results || places.results.length === 0) {
        throw new Error("ville");
    }

    const place = places.results[0];
    const wxUrl = "https://api.open-meteo.com/v1/forecast?latitude="
        + place.latitude
        + "&longitude="
        + place.longitude
        + "&current=temperature_2m,precipitation,wind_speed_10m";
    const wxRes = await fetch(wxUrl);

    if (!wxRes.ok) throw new Error("reseau");

    const wxData = await wxRes.json();

    return { ville: place, meteo: wxData.current };
}

// Donne un conseil simple selon la météo.
export function waterTip(meteo) {
    if (meteo.precipitation > 0) {
        return "Pluie : réduisez l'arrosage.";
    }

    if (meteo.temperature_2m >= 30) {
        return "Forte chaleur : surveillez l'hydratation.";
    }

    return "Vérifiez le sol avant d'arroser.";
}

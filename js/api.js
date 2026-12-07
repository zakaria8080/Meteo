// Charge les plantes depuis le fichier JSON.
export async function chargerPlantes() {
    const reponse = await fetch("./plants/plants.json");

    if (!reponse.ok) {
        throw new Error("plants.json introuvable");
    }

    const donnees = await reponse.json();
    return donnees.plants;
}


// Cherche la ville sur Open-Meteo.
export async function chargerMeteo(ville) {
    const urlVille = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(ville)
        + "&count=1&language=fr&format=json";

    const reponseVille = await fetch(urlVille);

    if (!reponseVille.ok) {
        throw new Error("reseau");
    }

    const lieux = await reponseVille.json();

    if (!lieux.results || lieux.results.length === 0) {
        throw new Error("ville");
    }

    const lieu = lieux.results[0];
    const urlMeteo = "https://api.open-meteo.com/v1/forecast?latitude="
        + lieu.latitude
        + "&longitude="
        + lieu.longitude
        + "&current=temperature_2m,precipitation,wind_speed_10m";

    const reponseMeteo = await fetch(urlMeteo);

    if (!reponseMeteo.ok) {
        throw new Error("reseau");
    }

    const donneesMeteo = await reponseMeteo.json();

    return {
        ville: lieu,
        meteo: donneesMeteo.current
    };
}


// Donne un conseil simple selon la météo.
export function conseilArrosage(meteo) {
    if (meteo.precipitation > 0) {
        return "Pluie : réduisez l'arrosage.";
    }

    if (meteo.temperature_2m >= 30) {
        return "Forte chaleur : surveillez l'hydratation.";
    }

    return "Vérifiez le sol avant d'arroser.";
}

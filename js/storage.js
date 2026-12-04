// Ce fichier charge et enregistre les données du navigateur.

export async function loadPlants() {
    const savedPlants = localStorage.getItem("floraDeskPlants");

    if (savedPlants) {
        return JSON.parse(savedPlants);
    }

    const response = await fetch("./plants/plants.json");
    if (!response.ok) throw new Error("Fichier plants.json introuvable");

    const data = await response.json();
    // Le fichier JSON range les plantes dans data.plants.
    return data.plants;
}

export function savePlants(plants) {
    localStorage.setItem("floraDeskPlants", JSON.stringify(plants));
}

export function loadSavedCity() {
    return localStorage.getItem("floraDeskCity") || "";
}

export function saveCity(city) {
    localStorage.setItem("floraDeskCity", city);
}

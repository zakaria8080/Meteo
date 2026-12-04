// Ce fichier relie les boutons, le formulaire et les autres fichiers JavaScript.
import { getWeather, getPlantAdvice } from "./api.js";
import { renderPlants, showFormMessage, showWeather } from "./ui.js";
import { loadPlants, savePlants, loadSavedCity, saveCity } from "./storage.js";
import { validatePlant } from "./validation.js";

const container = document.querySelector("#plantsContainer");
const form = document.querySelector("#plantForm");
const modal = document.querySelector("#plantModal");
let plants = [];
let editingId = null;

// Ouvrir ou fermer le formulaire.
function setModalOpen(isOpen) {
    modal.hidden = !isOpen;
    modal.classList.toggle("hidden", !isOpen);
}

function refreshPlants() {
    renderPlants(plants);
}

// Charger les plantes au démarrage.
async function startApp() {
    try {
        plants = await loadPlants();
        refreshPlants();
    } catch (error) {
        container.innerHTML = "<p>Impossible de charger les plantes. Ouvrez le projet avec Live Server.</p>";
    }
}

document.querySelector("#cityInput").value = loadSavedCity();
startApp();

// Lire les champs et ajouter ou modifier une plante.
function savePlant(event) {
    event.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const scientificName = document.querySelector("#scientificName").value.trim();
    const message = validatePlant(name, scientificName);

    if (message !== "") {
        showFormMessage(message);
        return;
    }

    const plant = {
        id: editingId || Date.now(),
        name: name,
        scientificName: scientificName,
        category: document.querySelector("#category").value,
        exposition: document.querySelector("#exposition").value,
        watering: document.querySelector("#watering").value,
        quantity: Number(document.querySelector("#quantity").value),
        price: Number(document.querySelector("#price").value),
        image: document.querySelector("#image").value.trim()
    };

    if (editingId) {
        // Remplacer la plante modifiée dans le tableau.
        for (let i = 0; i < plants.length; i++) {
            if (String(plants[i].id) === String(editingId)) plants[i] = plant;
        }
    } else {
        plants.push(plant);
    }

    savePlants(plants);
    refreshPlants();
    form.reset();
    editingId = null;
    resetFormTitle();
    showFormMessage("Plante enregistrée.");
    setModalOpen(false);
}

function resetFormTitle() {
    document.querySelector("#formTitle").textContent = "Ajouter une plante";
    document.querySelector("#submitBtn").textContent = "Ajouter";
    document.querySelector("#cancelBtn").hidden = true;
}

function openAddForm() {
    editingId = null;
    form.reset();
    resetFormTitle();
    showFormMessage("");
    setModalOpen(true);
}

function closeForm() {
    editingId = null;
    form.reset();
    resetFormTitle();
    showFormMessage("");
    setModalOpen(false);
}

function editOrDeletePlant(event) {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
        let selectedPlant = null;
        for (let i = 0; i < plants.length; i++) {
            if (String(plants[i].id) === editId) selectedPlant = plants[i];
        }

        if (selectedPlant !== null) {
            editingId = selectedPlant.id;
            document.querySelector("#name").value = selectedPlant.name;
            document.querySelector("#scientificName").value = selectedPlant.scientificName;
            document.querySelector("#category").value = selectedPlant.category;
            document.querySelector("#exposition").value = selectedPlant.exposition;
            document.querySelector("#watering").value = selectedPlant.watering || "Modéré";
            document.querySelector("#quantity").value = selectedPlant.quantity;
            document.querySelector("#price").value = selectedPlant.price;
            document.querySelector("#image").value = selectedPlant.image || "";
            document.querySelector("#formTitle").textContent = "Modifier une plante";
            document.querySelector("#submitBtn").textContent = "Enregistrer";
            document.querySelector("#cancelBtn").hidden = false;
            setModalOpen(true);
        }
    }

    if (deleteId && confirm("Voulez-vous supprimer cette plante ?")) {
        const remainingPlants = [];
        for (let i = 0; i < plants.length; i++) {
            if (String(plants[i].id) !== deleteId) remainingPlants.push(plants[i]);
        }
        plants = remainingPlants;
        savePlants(plants);
        refreshPlants();
    }
}

// Rechercher la météo de la ville saisie.
async function searchWeather() {
    const city = document.querySelector("#cityInput").value.trim();
    if (city === "") {
        showWeather("Entrez le nom d'une ville.");
        return;
    }

    showWeather("Chargement de la météo...");
    try {
        const result = await getWeather(city);
        const place = result.place;
        const current = result.current;
        const advice = getPlantAdvice(current);
        showWeather(place.name + " : " + current.temperature_2m + " °C, vent " + current.wind_speed_10m + " km/h, pluie " + current.precipitation + " mm. " + advice);
        saveCity(city);
    } catch (error) {
        if (error.message === "city") showWeather("Ville introuvable. Vérifiez son nom.");
        else showWeather("Météo indisponible. Vérifiez votre connexion.");
    }
}

form.addEventListener("submit", savePlant);
container.addEventListener("click", editOrDeletePlant);
document.querySelector("#openFormBtn").addEventListener("click", openAddForm);
document.querySelector("#cancelBtn").addEventListener("click", closeForm);
document.querySelector("#closeModalBtn").addEventListener("click", closeForm);
document.querySelector("#weatherBtn").addEventListener("click", searchWeather);

document.querySelector("#cityInput").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather()
    }
});

document.querySelector("#searchInput").addEventListener("input", refreshPlants);
document.querySelector("#categoryFilter").addEventListener("change", refreshPlants);
document.querySelector("#sortSelect").addEventListener("change", refreshPlants);
modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeForm();
    }
});

// Ce fichier relie les données, l'interface et les actions de l'application.
import { chargerPlantes, chargerMeteo, conseilArrosage } from "./api.js";
import { afficherPlantes, afficherMessageForm, afficherMessageMeteo } from "./ui.js";
import { verifierNoms } from "./validation.js";

const plantGrid = document.getElementById("plantsContainer");
const plantForm = document.getElementById("plantForm");
const plantModal = document.getElementById("plantModal");
const cityInput = document.getElementById("cityInput");

let plantes = [];
let editingId = null;


// Affiche les cartes et recalcule les indicateurs du stock.
function renderCards() {
    afficherPlantes(plantes);
}


// Ferme le formulaire et prépare-le pour la prochaine action.
function closeModal() {
    plantModal.hidden = true;
    plantForm.reset();
    editingId = null;

    document.getElementById("formTitle").textContent = "Ajouter une plante";
    document.getElementById("submitBtn").textContent = "Ajouter";
    document.getElementById("cancelBtn").hidden = true;

    afficherMessageForm("");
}


// Ouvre le formulaire en mode ajout ou modification.
function openModal(plante = null) {
    plantForm.reset();
    afficherMessageForm("");

    if (plante) {
        editingId = plante.id;

        document.getElementById("name").value = plante.name;
        document.getElementById("scientificName").value = plante.scientificName;
        document.getElementById("category").value = plante.category;
        document.getElementById("exposition").value = plante.exposition;
        document.getElementById("watering").value = plante.watering || "Modéré";
        document.getElementById("quantity").value = plante.quantity;
        document.getElementById("price").value = plante.price;
        document.getElementById("image").value = plante.image || "";

        document.getElementById("formTitle").textContent = "Modifier une plante";
        document.getElementById("submitBtn").textContent = "Enregistrer";
        document.getElementById("cancelBtn").hidden = false;
    } else {
        editingId = null;
        document.getElementById("formTitle").textContent = "Ajouter une plante";
        document.getElementById("submitBtn").textContent = "Ajouter";
        document.getElementById("cancelBtn").hidden = true;
    }

    plantModal.hidden = false;
}


// Charge l'inventaire initial depuis plants/plants.json.
async function initialize() {
    plantes = await chargerPlantes();
}


// Lit les valeurs du formulaire.
function readForm() {
    return {
        name: document.getElementById("name").value.trim(),
        scientificName: document.getElementById("scientificName").value.trim(),
        category: document.getElementById("category").value,
        exposition: document.getElementById("exposition").value,
        watering: document.getElementById("watering").value,
        quantity: document.getElementById("quantity").value,
        price: document.getElementById("price").value,
        image: document.getElementById("image").value.trim()
    };
}


// Vérifie les noms avant d'ajouter ou de modifier une plante.
function validatePlant(plantInfo) {
    return verifierNoms(plantInfo.name, plantInfo.scientificName);
}


// Ajoute une nouvelle plante à l'inventaire courant.
function addPlant(plante) {
    plantes.push({ ...plante, id: Date.now() });
}


// Met à jour la plante choisie.
function updatePlant(id, changements) {
    const index = plantes.findIndex((plante) => String(plante.id) === String(id));

    if (index !== -1) {
        plantes[index] = { ...plantes[index], ...changements, id: plantes[index].id };
    }
}


// Supprime la plante choisie.
function deletePlant(id) {
    plantes = plantes.filter((plante) => String(plante.id) !== String(id));
}


// Enregistre le formulaire en ajout ou en modification.
function handleSubmit(event) {
    event.preventDefault();

    const plantInfo = readForm();
    const error = validatePlant(plantInfo);

    if (error) {
        afficherMessageForm(error);
        return;
    }

    const plante = {
        name: plantInfo.name,
        scientificName: plantInfo.scientificName,
        category: plantInfo.category,
        exposition: plantInfo.exposition,
        watering: plantInfo.watering,
        quantity: Number(plantInfo.quantity),
        price: Number(plantInfo.price.replace(",", ".")),
        image: plantInfo.image
    };

    if (editingId === null) {
        addPlant(plante);
    } else {
        updatePlant(editingId, plante);
    }

    renderCards();
    closeModal();
}


// Gère les actions Modifier et Supprimer des cartes.
function handleCardClick(event) {
    const button = event.target.closest("button[data-edit], button[data-delete]");

    if (!button || !plantGrid.contains(button)) {
        return;
    }

    if (button.dataset.edit) {
        const plante = plantes.find((item) => String(item.id) === button.dataset.edit);

        if (plante) {
            openModal(plante);
        }
    } else if (button.dataset.delete) {
        const confirmer = confirm("Voulez-vous supprimer cette plante ?");

        if (confirmer) {
            deletePlant(button.dataset.delete);
            renderCards();
        }
    }
}


// Recherche la météo et affiche un conseil d'arrosage.
async function handleWeatherSearch(city) {
    const ville = city.trim();

    if (ville === "") {
        afficherMessageMeteo("Entrez le nom d'une ville.");
        return;
    }

    afficherMessageMeteo("Chargement de la météo...");

    try {
        const resultat = await chargerMeteo(ville);
        const meteo = resultat.meteo;
        const conseil = conseilArrosage(meteo);
        const message = `${resultat.ville.name} : ${meteo.temperature_2m} °C, vent ${meteo.wind_speed_10m} km/h, pluie ${meteo.precipitation} mm. ${conseil}`;

        afficherMessageMeteo(message);
    } catch (error) {
        if (error.message === "ville") {
            afficherMessageMeteo("Ville introuvable. Vérifiez son nom.");
        } else {
            afficherMessageMeteo("Météo indisponible. Vérifiez votre connexion.");
        }
    }
}


// Recharge la météo quand on appuie sur Entrée dans le champ Ville.
function handleCityKeydown(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        handleWeatherSearch(cityInput.value);
    }
}


// Démarre l'application et garde la liste à jour même si le chargement échoue.
let inventoryError = "";

try {
    await initialize();
} catch (error) {
    inventoryError = "Impossible de charger les plantes. Ouvrez le projet avec Live Server.";
} finally {
    renderCards();

    if (inventoryError) {
        plantGrid.innerHTML = `<p class="rounded bg-red-50 p-4 text-red-800">${inventoryError}</p>`;
    }
}


// Événements de recherche, filtre et tri.
document.getElementById("searchInput").addEventListener("input", renderCards);
document.getElementById("categoryFilter").addEventListener("change", renderCards);
document.getElementById("sortSelect").addEventListener("change", renderCards);


// Événements de fermeture de la fenêtre du formulaire.
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);

plantModal.addEventListener("click", (event) => {
    if (event.target === plantModal) {
        closeModal();
    }
});


// Ouvre le formulaire pour ajouter une plante.
document.getElementById("openFormBtn").addEventListener("click", () => {
    openModal();
});


// Gère les actions Modifier et Supprimer sur les cartes.
plantGrid.addEventListener("click", handleCardClick);


// Enregistre une nouvelle plante ou les modifications apportées.
plantForm.addEventListener("submit", handleSubmit);


// Événements de recherche météo.
document.getElementById("weatherBtn").addEventListener("click", () => {
    handleWeatherSearch(cityInput.value);
});
cityInput.addEventListener("keydown", handleCityKeydown);

import { getPlants, getMeteo, waterTip } from "./api.js";
import { showPlants, formMsg, meteoMsg } from "./ui.js";
import { checkForm } from "./validation.js";

let plants = [];
let editId = null;

const plantBox = document.getElementById("plantsBox");
const plantForm = document.getElementById("plantForm");
const plantModal = document.getElementById("plantModal");
const cityInput = document.getElementById("cityInput");

function render() {
    showPlants(plants);
}

function openModal(plant = null) {
    plantForm.reset();
    formMsg("");

    if (plant) {
        editId = plant.id;
        document.getElementById("name").value = plant.name;
        document.getElementById("sciName").value = plant.scientificName;
        document.getElementById("category").value = plant.category;
        document.getElementById("exposition").value = plant.exposition;
        document.getElementById("watering").value = plant.watering;
        document.getElementById("quantity").value = plant.quantity;
        document.getElementById("price").value = plant.price;
        document.getElementById("image").value = plant.image || "";
        document.getElementById("formTitle").textContent = "Modifier une plante";
        document.getElementById("submitBtn").textContent = "Enregistrer";
        document.getElementById("cancelBtn").hidden = false;
    } else {
        editId = null;
        document.getElementById("formTitle").textContent = "Ajouter une plante";
        document.getElementById("submitBtn").textContent = "Ajouter";
        document.getElementById("cancelBtn").hidden = true;
    }

    plantModal.hidden = false;
}

function closeModal() {
    plantModal.hidden = true;
    plantForm.reset();
    document.getElementById("formTitle").textContent = "Ajouter une plante";
    document.getElementById("submitBtn").textContent = "Ajouter";
    document.getElementById("cancelBtn").hidden = true;
    formMsg("");
}

function readForm() {
    return {
        name: document.getElementById("name").value.trim(),
        scientificName: document.getElementById("sciName").value.trim(),
        category: document.getElementById("category").value,
        exposition: document.getElementById("exposition").value,
        watering: document.getElementById("watering").value,
        quantity: document.getElementById("quantity").value.trim(),
        price: document.getElementById("price").value.trim(),
        image: document.getElementById("image").value.trim()
    };
}

function savePlant(plant) {
    const item = {
        ...plant,
        quantity: Number(plant.quantity),
        price: Number(plant.price)
    };

    if (editId === null) {
        plants.push({ ...item, id: "plt-" + Date.now() });
    } else {
        plants = plants.map((old) =>
            String(old.id) === String(editId) ? { ...old, ...item } : old
        );
    }

    render();
    closeModal();
}

function submitForm(event) {
    event.preventDefault();

    const plant = readForm();
    const error = checkForm(plant);

    if (error) {
        formMsg(error);
        return;
    }

    savePlant(plant);
}

function cardClick(event) {
    const btn = event.target.closest("button[data-edit], button[data-delete]");

    if (!btn) return;

    if (btn.dataset.edit) {
        const plant = plants.find((item) => String(item.id) === btn.dataset.edit);
        if (plant) openModal(plant);
        return;
    }

    if (btn.dataset.delete && confirm("Voulez-vous supprimer cette plante ?")) {
        plants = plants.filter((item) => String(item.id) !== btn.dataset.delete);
        render();
    }
}

async function searchWx() {
    const city = cityInput.value.trim();

    if (!city) {
        meteoMsg("Entrez le nom d'une ville.");
        return;
    }

    meteoMsg("Chargement de la météo...");

    try {
        const data = await getMeteo(city);
        const meteo = data.meteo;
        const advice = waterTip(meteo);

        meteoMsg(
            `${data.ville.name} : ${meteo.temperature_2m} °C, vent ${meteo.wind_speed_10m} km/h, pluie ${meteo.precipitation} mm. ${advice}`
        );
    } catch (error) {
        if (error.message === "ville") {
            meteoMsg("Ville introuvable. Vérifiez son nom.");
        } else {
            meteoMsg("Météo indisponible. Vérifiez votre connexion.");
        }
    }
}

async function init() {
    try {
        plants = await getPlants();
        render();
    } catch (error) {
        plantBox.innerHTML = "<p>Impossible de charger les plantes.</p>";
    }
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("catFilter").addEventListener("change", render);
document.getElementById("sortSelect").addEventListener("change", render);
document.getElementById("openBtn").addEventListener("click", () => openModal());
document.getElementById("closeBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
document.getElementById("weatherBtn").addEventListener("click", searchWx);
plantForm.addEventListener("submit", submitForm);
plantBox.addEventListener("click", cardClick);

plantModal.addEventListener("click", (event) => {
    if (event.target === plantModal) closeModal();
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchWx();
});

init();

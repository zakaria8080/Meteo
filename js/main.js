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

function openModal(plant) {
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
        document.getElementById("image").value = plant.image;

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
    editId = null;

    document.getElementById("formTitle").textContent = "Ajouter une plante";
    document.getElementById("submitBtn").textContent = "Ajouter";
    document.getElementById("cancelBtn").hidden = true;
    formMsg("");
}

function readForm() {
    const plant = {
        name: document.getElementById("name").value.trim(),
        scientificName: document.getElementById("sciName").value.trim(),
        category: document.getElementById("category").value,
        exposition: document.getElementById("exposition").value,
        watering: document.getElementById("watering").value,
        quantity: document.getElementById("quantity").value,
        price: document.getElementById("price").value,
        image: document.getElementById("image").value.trim()
    };

    return plant;
}
// ajouter : 
function addPlant(plant) {
    plant.quantity = Number(plant.quantity);
    plant.price = Number(plant.price);
    plant.id = "plt-" + Date.now();
    plants.push(plant);

    render();
    closeModal();
}
// modifier : 
function updatePlant(plant) {
    plant.quantity = Number(plant.quantity);
    plant.price = Number(plant.price);

    for (let i = 0; i < plants.length; i++) {
        if (plants[i].id === editId) {
            plants[i].name = plant.name;
            plants[i].scientificName = plant.scientificName;
            plants[i].category = plant.category;
            plants[i].exposition = plant.exposition;
            plants[i].watering = plant.watering;
            plants[i].quantity = plant.quantity;
            plants[i].price = plant.price;
            plants[i].image = plant.image;
            break;
        }
    }

    render();
    closeModal();
}

function submitForm(event) {
    event.preventDefault();

    const plant = readForm();
    const error = checkForm(plant);

    if (error !== "") {
        formMsg(error);
        return;
    }

    if (editId === null) {
        addPlant(plant);
    } else {
        updatePlant(plant);
    }
}
// delete : 
function cardClick(event) {
    const editBtn = event.target.closest("[data-edit]");
    const delBtn = event.target.closest("[data-delete]");

    if (editBtn) {
        for (let i = 0; i < plants.length; i++) {
            if (plants[i].id === editBtn.dataset.edit) {
                openModal(plants[i]);
                break;
            }
        }
    }

    if (delBtn) {
        if (confirm("Voulez-vous supprimer cette plante ?")) {
            for (let i = 0; i < plants.length; i++) {
                if (plants[i].id === delBtn.dataset.delete) {
                    plants.splice(i, 1);
                    break;
                }
            }

            render();
        }
    }
}

async function searchWx() {
    const city = cityInput.value.trim();

    if (city === "") {
        meteoMsg("Entrez le nom d'une ville.");
        return;
    }

    meteoMsg("Chargement de la météo...");

    try {
        const result = await getMeteo(city);
        const weather = result.meteo;
        const advice = waterTip(weather);
        const message = result.ville.name + " : "
            + weather.temperature_2m + " °C, vent "
            + weather.wind_speed_10m + " km/h, pluie "
            + weather.precipitation + " mm. " + advice;

        meteoMsg(message);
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

document.getElementById("openBtn").addEventListener("click", function () {
    openModal(null);
});

document.getElementById("closeBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
document.getElementById("weatherBtn").addEventListener("click", searchWx);

plantForm.addEventListener("submit", submitForm);
plantBox.addEventListener("click", cardClick);

plantModal.addEventListener("click", function (event) {
    if (event.target === plantModal) {
        closeModal();
    }
});

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        searchWx();
    }
});

init();

// Ce fichier affiche les plantes et les indicateurs dans la page.

function addQuantity(total, plant) {
    return total + Number(plant.quantity);
}

function addStockValue(total, plant) {
    return total + Number(plant.quantity) * Number(plant.price);
}

export function updateDashboard(plants) {
    // reduce additionne les quantités et la valeur de toutes les plantes.
    const units = plants.reduce(addQuantity, 0);
    const value = plants.reduce(addStockValue, 0);

    document.querySelector("#totalReferences").textContent = plants.length;
    document.querySelector("#totalUnits").textContent = units;
    document.querySelector("#totalValue").textContent = value.toFixed(2) + " DH";
}

function plantMatchesSearch(plant) {
    const search = document.querySelector("#searchInput").value.toLowerCase().trim();
    const category = document.querySelector("#categoryFilter").value;
    const nameMatches = plant.name.toLowerCase().includes(search) || plant.scientificName.toLowerCase().includes(search);
    const categoryMatches = category === "all" || plant.category === category;
    return nameMatches && categoryMatches;
}

function sortPlants(plants) {
    const sort = document.querySelector("#sortSelect").value;

    if (sort === "name-asc") plants.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (sort === "name-desc") plants.sort(function (a, b) { return b.name.localeCompare(a.name); });
    if (sort === "price-asc") plants.sort(function (a, b) { return a.price - b.price; });
    if (sort === "price-desc") plants.sort(function (a, b) { return b.price - a.price; });
    if (sort === "quantity-asc") plants.sort(function (a, b) { return a.quantity - b.quantity; });
    if (sort === "quantity-desc") plants.sort(function (a, b) { return b.quantity - a.quantity; });
}

export function renderPlants(plants) {
    const container = document.querySelector("#plantsContainer");
    // filter garde seulement les plantes qui correspondent à la recherche.
    const shownPlants = plants.filter(plantMatchesSearch);
    sortPlants(shownPlants);
    document.querySelector("#plantCount").textContent = shownPlants.length + " plante(s)";

    if (shownPlants.length === 0) {
        container.innerHTML = "<p class='rounded border border-gray-200 bg-white p-4 text-gray-600'>Aucune plante trouvée.</p>";
    } else {
        let cards = "";
        for (let i = 0; i < shownPlants.length; i++) {
            const plant = shownPlants[i];
            let image = "";
            let criticalStock = "";

            if (plant.image) {
                image = `<img class="h-40 w-full object-cover" src="${plant.image}" alt="${plant.name}">`;
            }
            if (plant.quantity <= 5) {
                criticalStock = "<p><span class='rounded bg-red-100 px-2 py-1 text-sm text-red-800'>Stock critique</span></p>";
            }

            cards += `
        <article class="overflow-hidden rounded-lg border border-green-100 bg-white">
          ${image}
          <div class="space-y-2 p-4">
            <h3 class="font-bold text-green-900">${plant.name}</h3>
            <p class="text-sm italic text-gray-600">${plant.scientificName}</p>
            <p class="text-sm">${plant.category} · ${plant.exposition} · Arrosage : ${plant.watering || "Modéré"}</p>
            <p class="text-sm">Quantité : <strong>${plant.quantity}</strong> · ${Number(plant.price).toFixed(2)} DH / unité</p>
            ${criticalStock}
            <div class="flex gap-2">
              <button type="button" data-edit="${plant.id}" class="rounded bg-green-700 px-3 py-2 text-sm text-white">Modifier</button>
              <button type="button" data-delete="${plant.id}" class="rounded bg-red-700 px-3 py-2 text-sm text-white">Supprimer</button>
            </div>
          </div>
        </article>`;
        }
        container.innerHTML = cards;
    }

    updateDashboard(plants);
}

export function showFormMessage(message) {
    document.querySelector("#formMessage").textContent = message;
}

export function showWeather(message) {
    document.querySelector("#weatherResult").textContent = message;
}

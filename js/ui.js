
export function showPlants(plants) {
    const box = document.getElementById("plantsBox");
    const query = document.getElementById("search").value.toLowerCase().trim();
    const cat = document.getElementById("catFilter").value;
    const sort = document.getElementById("sortSelect").value;

    let shown = plants.filter((plant) => {
        const nameOk = plant.name.toLowerCase().includes(query);
        const sciOk = plant.scientificName.toLowerCase().includes(query);
        const catOk = cat === "all" || plant.category === cat;
        return (nameOk || sciOk) && catOk;
    });

    if (sort === "name-asc") {
        shown.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
        shown.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === "price-asc") {
        shown.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
        shown.sort((a, b) => b.price - a.price);
    } else if (sort === "quantity-asc") {
        shown.sort((a, b) => a.quantity - b.quantity);
    } else if (sort === "quantity-desc") {
        shown.sort((a, b) => b.quantity - a.quantity);
    }

    document.getElementById("plantCount").textContent = shown.length + " plante(s)";

    if (plants.length === 0) {
        box.innerHTML = "<p>Aucune plante dans l'inventaire.</p>";
    } else if (shown.length === 0) {
        box.innerHTML = "<p>Aucun résultat.</p>";
    } else {
        box.innerHTML = shown.map((plant) => {
            const img = plant.image
                ? `<img class="h-40 w-full object-cover" src="${plant.image}" alt="${plant.name}">`
                : "";
            const stock = plant.quantity <= 5
                ? "<p class='rounded bg-red-100 px-2 py-1 text-sm text-red-800'>Stock critique</p>"
                : "";

            return `
                <article class="overflow-hidden rounded-lg border border-green-100 bg-white">
                    ${img}
                    <div class="space-y-2 p-4">
                        <h3 class="font-bold text-green-900">${plant.name}</h3>
        <p class="text-sm italic text-gray-600">${plant.scientificName}</p>
                        <p class="text-sm">${plant.category} · ${plant.exposition} · Arrosage : ${plant.watering || "Modéré"}</p>
                        <p class="text-sm">Quantité : ${plant.quantity} · ${Number(plant.price).toFixed(2)} DH / unité</p>
                        ${stock}
                        <div class="flex gap-2">
                            <button class="rounded bg-green-700 px-3 py-2 text-sm text-white" data-edit="${plant.id}" type="button">Modifier</button>
                            <button class="rounded bg-red-700 px-3 py-2 text-sm text-white" data-delete="${plant.id}" type="button">Supprimer</button>
                        </div>
                    </div>
                </article>`;
        }).join("");
    }

    const units = plants.reduce((sum, plant) => sum + Number(plant.quantity), 0);
    const value = plants.reduce(
        (sum, plant) => sum + Number(plant.quantity) * Number(plant.price),
        0
    );

    document.getElementById("refTotal").textContent = plants.length;
    document.getElementById("totalUnits").textContent = units;
    document.getElementById("totalValue").textContent = value.toFixed(2) + " DH";
}

export function formMsg(text) {
    document.getElementById("formMsg").textContent = text;
}

export function meteoMsg(text) {
    document.getElementById("weatherOut").textContent = text;
}

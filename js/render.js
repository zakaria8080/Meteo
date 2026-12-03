const container = document.getElementById("plantsContainer");

export function displayPlants(plants) {
    container.innercontent = "";

    if (plants.length === 0) {
        container.innercontent = "<p>Aucune plante trouvée.</p>";
        return;
    }

    for (let i = 0; i < plants.length; i++) {
        const plant = plants[i];

        const card = document.createElement("article");
        card.className = "plant-card";

        let content = "";

        if (plant.image) {
            content += "<img src='" + plant.image + "'>";
        }

        if (plant.quantity <= 5) {
            content += "<span class='critical'>Stock critique</span>";
        }

        content += "<h3>" + plant.name + "</h3>";
        content += "<p>" + plant.scientificName + "</p>";
        content += "<p>Catégorie : " + plant.category + "</p>";
        content += "<p>Exposition : " + plant.exposition + "</p>";
        content += "<p>Arrosage : " + plant.watering + "</p>";
        content += "<p>Quantité : " + plant.quantity + "</p>";
        content += "<p>Prix : " + plant.price + " DH</p>";
        content += "<button class='edit-btn' data-action='edit' data-id='" + plant.id + "'>Modifier</button>";
        content += "<button class='delete-btn' data-action='delete' data-id='" + plant.id + "'>Supprimer</button>";

        card.innercontent = content;
        container.appendChild(card);
    }
}

export function updateDashboard(plants) {
    let totalQuantity = 0;
    let totalValue = 0;

    for (let i = 0; i < plants.length; i++) {
        totalQuantity = totalQuantity + Number(plants[i].quantity);
        totalValue = totalValue + Number(plants[i].quantity) * Number(plants[i].price);
    }

    document.getElementById("totalReferences").textContent = plants.length;
    document.getElementById("totalQuantity").textContent = totalQuantity;
    document.getElementById("totalValue").textContent = totalValue + " DH";
    document.getElementById("plantCount").textContent = plants.length + " plante(s)";
}

export function filterPlants(plants, search, category, sort) {
    const result = [];
    const text = search.toLowerCase();

    for (let i = 0; i < plants.length; i++) {
        const plant = plants[i];
        const name = plant.name.toLowerCase();
        const scientificName = plant.scientificName.toLowerCase();

        const matchesSearch = name.includes(text) || scientificName.includes(text);
        const matchesCategory = category === "all" || plant.category === category;

        if (matchesSearch && matchesCategory) {
            result.push(plant);
        }
    }

    if (sort === "name-asc") {
        result.sort(function (a, b) {
            return a.name.localeCompare(b.name);
        });
    }

    if (sort === "name-desc") {
        result.sort(function (a, b) {
            return b.name.localeCompare(a.name);
        });
    }

    if (sort === "price-asc") {
        result.sort(function (a, b) {
            return a.price - b.price;
        });
    }

    if (sort === "price-desc") {
        result.sort(function (a, b) {
            return b.price - a.price;
        });
    }

    if (sort === "quantity-asc") {
        result.sort(function (a, b) {
            return a.quantity - b.quantity;
        });
    }

    if (sort === "quantity-desc") {
        result.sort(function (a, b) {
            return b.quantity - a.quantity;
        });
    }

    return result;
}
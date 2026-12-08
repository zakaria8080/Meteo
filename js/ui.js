export function showPlants(plants) {
    const box = document.getElementById("plantsBox");
    const query = document.getElementById("search").value.toLowerCase().trim();
    const cat = document.getElementById("catFilter").value;
    const sort = document.getElementById("sortSelect").value;
    let shown = [];
    // nabatat 3la hsab kola categories kandirhom f shown : 
    for (let i = 0; i < plants.length; i++) {
        const plant = plants[i];
        const name = plant.name.toLowerCase();
        const sci = plant.scientificName.toLowerCase();

        if ((name.includes(query) || sci.includes(query)) &&
            (cat === "all" || plant.category === cat)) {
            shown.push(plant);
        }
    }
    // tartib ta3 les elements 3la hsab les conditions : 
    for (let i = 0; i < shown.length; i++) {
        for (let j = i + 1; j < shown.length; j++) {
            let change = false;

            if (sort === "name-asc" && shown[i].name > shown[j].name) {
                change = true;
            }
            if (sort === "name-desc" && shown[i].name < shown[j].name) {
                change = true;
            }
            if (sort === "price-asc" && shown[i].price > shown[j].price) {
                change = true;
            }
            if (sort === "price-desc" && shown[i].price < shown[j].price) {
                change = true;
            }
            if (sort === "quantity-asc" && shown[i].quantity > shown[j].quantity) {
                change = true;
            }
            if (sort === "quantity-desc" && shown[i].quantity < shown[j].quantity) {
                change = true;
            }

            if (change) {
                const temp = shown[i];
                shown[i] = shown[j];
                shown[j] = temp;
            }
        }
    }

    document.getElementById("plantCount").textContent = shown.length + " plante(s)";
    // plants lamsahthom kamlin : 
    if (plants.length === 0) {
        box.innerHTML = "<p>Aucune plante dans l'inventaire.</p>";
    }
    // ila mal9itch l3onsor libghit : 
    else if (shown.length === 0) {
        box.innerHTML = "<p>Aucun résultat.</p>";
    }
    // howa kay3rd nbtat likaynin kdir lihom cart ta3hom : 
    else {
        let cards = "";

        for (let i = 0; i < shown.length; i++) {
            const plant = shown[i];
            let img = "";
            let stock = "";

            if (plant.image !== "") {
                img = '<img class="h-40 w-full object-cover" src="' + plant.image
                    + '" alt="' + plant.name + '">';
            }

            if (plant.quantity <= 5) {
                stock = "<p class='rounded bg-red-100 px-2 py-1 text-sm text-red-800'>Stock critique</p>";
            }

            cards = cards + '<article class="overflow-hidden rounded-lg border border-green-100 bg-white">';
            cards = cards + img;
            cards = cards + '<div class="space-y-2 p-4">';
            cards = cards + '<h3 class="font-bold text-green-900">' + plant.name + '</h3>';
            cards = cards + '<p class="text-sm italic text-gray-600">' + plant.scientificName + '</p>';
            cards = cards + '<p class="text-sm">' + plant.category + ' · ' + plant.exposition;
            cards = cards + ' · Arrosage : ' + plant.watering + '</p>';
            cards = cards + '<p class="text-sm">Quantité : ' + plant.quantity + ' · ';
            cards = cards + Number(plant.price).toFixed(2) + ' DH / unité</p>';
            cards = cards + stock;
            cards = cards + '<div class="flex gap-2">';
            cards = cards + '<button class="rounded bg-green-700 px-3 py-2 text-sm text-white" data-edit="'
                + plant.id + '" type="button">Modifier</button>';
            cards = cards + '<button class="rounded bg-red-700 px-3 py-2 text-sm text-white" data-delete="'
                + plant.id + '" type="button">Supprimer</button>';
            cards = cards + '</div></div></article>';
        }

        box.innerHTML = cards;
    }

    let units = 0;
    let value = 0;
    // lvalue likibano f dashbord : 
    for (let i = 0; i < plants.length; i++) {
        units = units + Number(plants[i].quantity);
        value = value + Number(plants[i].quantity) * Number(plants[i].price);
    }

    document.getElementById("refTotal").textContent = plants.length;
    document.getElementById("totalUnits").textContent = units;
    document.getElementById("totalValue").textContent = value.toFixed(2) + " DH";
}
// kat3tik msg li fltht lform ta3 ajouter w modifier : 
export function formMsg(text) {
    document.getElementById("formMsg").textContent = text;
}
// lmsg ta3 meteo fach kat9lb 3la ville : 
export function meteoMsg(text) {
    document.getElementById("weatherOut").textContent = text;
}

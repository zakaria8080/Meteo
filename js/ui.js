// Affiche les plantes et calcule les indicateurs.
export function afficherPlantes(plantes) {
    const liste = document.getElementById("plantsContainer");
    const recherche = document.getElementById("searchInput").value.toLowerCase().trim();
    const categorie = document.getElementById("categoryFilter").value;
    const tri = document.getElementById("sortSelect").value;

    // Garde les plantes qui correspondent aux deux filtres.
    const plantesFiltrees = plantes.filter(function (plante) {
        const nomCommun = plante.name.toLowerCase().includes(recherche);
        const nomScientifique = plante.scientificName.toLowerCase().includes(recherche);
        const bonneCategorie = categorie === "all" || plante.category === categorie;

        return (nomCommun || nomScientifique) && bonneCategorie;
    });

    // Trie les plantes selon le menu choisi.
    if (tri === "name-asc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteA.name.localeCompare(planteB.name);
        });
    }

    if (tri === "name-desc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteB.name.localeCompare(planteA.name);
        });
    }

    if (tri === "price-asc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteA.price - planteB.price;
        });
    }

    if (tri === "price-desc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteB.price - planteA.price;
        });
    }

    if (tri === "quantity-asc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteA.quantity - planteB.quantity;
        });
    }

    if (tri === "quantity-desc") {
        plantesFiltrees.sort(function (planteA, planteB) {
            return planteB.quantity - planteA.quantity;
        });
    }

    document.getElementById("plantCount").textContent = plantesFiltrees.length + " plante(s)";

    if (plantes.length === 0) {
        liste.innerHTML = "<p class='rounded bg-green-100 p-4'>Aucune plante dans l'inventaire.</p>";
    } else if (plantesFiltrees.length === 0) {
        liste.innerHTML = "<p class='rounded bg-green-100 p-4'>Aucun résultat.</p>";
    } else {
        let cartes = "";

        for (const plante of plantesFiltrees) {
            let image = "";
            let alerte = "";

            if (plante.image) {
                image = `<img class="h-40 w-full object-cover" src="${plante.image}" alt="${plante.name}">`;
            }

            if (plante.quantity <= 5) {
                alerte = "<p class='rounded bg-red-100 px-2 py-1 text-sm text-red-800'>Stock critique</p>";
            }

            cartes += `
                <article class="overflow-hidden rounded-lg border border-green-100 bg-white">
                    ${image}
                    <div class="space-y-2 p-4">
                        <h3 class="font-bold text-green-900">${plante.name}</h3>
                        <p class="text-sm italic text-gray-600">${plante.scientificName}</p>
                        <p class="text-sm">${plante.category} · ${plante.exposition} · Arrosage : ${plante.watering || "Modéré"}</p>
                        <p class="text-sm">Quantité : ${plante.quantity} · ${Number(plante.price).toFixed(2)} DH / unité</p>
                        ${alerte}
                        <div class="flex gap-2">
                            <button class="rounded bg-green-700 px-3 py-2 text-sm text-white" data-edit="${plante.id}" type="button">Modifier</button>
                            <button class="rounded bg-red-700 px-3 py-2 text-sm text-white" data-delete="${plante.id}" type="button">Supprimer</button>
                        </div>
                    </div>
                </article>`;
        }

        liste.innerHTML = cartes;
    }

    // Calcule les indicateurs du stock avec reduce.
    const unites = plantes.reduce(function (total, plante) {
        return total + Number(plante.quantity);
    }, 0);

    const valeur = plantes.reduce(function (total, plante) {
        return total + Number(plante.quantity) * Number(plante.price);
    }, 0);

    document.getElementById("totalReferences").textContent = plantes.length;
    document.getElementById("totalUnits").textContent = unites;
    document.getElementById("totalValue").textContent = valeur.toFixed(2) + " DH";
}


// Affiche un message sous le formulaire.
export function afficherMessageForm(texte) {
    document.getElementById("formMessage").textContent = texte;
}


// Affiche le résultat météo ou son état de chargement.
export function afficherMessageMeteo(texte) {
    document.getElementById("weatherResult").textContent = texte;
}

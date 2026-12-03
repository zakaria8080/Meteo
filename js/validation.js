export function validatePlant(plant) {
    const nameRegex = /^[\p{L}\s'-]{2,70}$/u;
    const scientificRegex = /^[\p{L}\s.-]{2,90}$/u;

    if (!nameRegex.test(plant.name)) {
        alert("Le nom commun doit contenir 2 à 70 lettres.");
        return false;
    }

    if (!scientificRegex.test(plant.scientificName)) {
        alert("Le nom scientifique n'est pas valide.");
        return false;
    }

    if (plant.category === "" || plant.exposition === "") {
        alert("Choisissez une catégorie et une exposition.");
        return false;
    }

    if (plant.quantity === "" || plant.quantity < 0) {
        alert("La quantité doit être 0 ou plus.");
        return false;
    }

    if (plant.price === "" || plant.price < 0) {
        alert("Le prix doit être 0 ou plus.");
        return false;
    }

    return true;
}
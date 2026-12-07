export function checkForm(plant) {
    const nameRe = /^[\p{L}][\p{L} .\u2019'-]{1,59}$/u;
    const qtyRe = /^(0|[1-9]\d{0,4})$/;
    const priceRe = /^\d{1,6}(\.\d{1,2})?$/;
    const urlRe = /^$|^https?:\/\/\S+$/i;

    if (!nameRe.test(plant.name)) {
        return "Entrez un nom de plante valide.";
    }

    if (!nameRe.test(plant.scientificName)) {
        return "Entrez un nom scientifique valide.";
    }

    if (!plant.category || !plant.exposition) {
        return "Choisissez une catégorie et une exposition.";
    }

    if (!qtyRe.test(plant.quantity)) {
        return "Entrez une quantité entière valide.";
    }

    if (!priceRe.test(plant.price)) {
        return "Entrez un prix valide.";
    }

    if (!urlRe.test(plant.image)) {
        return "Entrez une URL d'image valide.";
    }

    return "";
}

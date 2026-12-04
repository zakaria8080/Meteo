// vérifie les noms formulaire.

export function validatePlant(name, scientificName) {

    const namePattern = /^[\p{L}][\p{L} '\u2019-]{1,6}$/u;

    if (!namePattern.test(name.trim())) {
        return "Entrez un nom valide.";
    }
    if (!namePattern.test(scientificName.trim())) {
        return "Entrez un nom scientifique valide.";
    }
    return "";
}

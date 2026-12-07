// Vérifie le nom commun et le nom scientifique.
export function verifierNoms(nom, nomScientifique) {
    // Le nom contient des lettres, espaces, points ou tirets.
    const formeNom = /^[\p{L}][\p{L} .\u2019'-]{1,59}$/u;

    if (!formeNom.test(nom.trim())) {
        return "Entrez un nom de plante valide.";
    }

    if (!formeNom.test(nomScientifique.trim())) {
        return "Entrez un nom scientifique valide.";
    }

    return "";
}

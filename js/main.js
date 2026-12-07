// Ce fichier gère les actions de la page.
import { chargerPlantes, chargerMeteo, conseilArrosage } from "./api.js";
import { afficherPlantes, afficherMessageForm, afficherMessageMeteo } from "./ui.js";
import { verifierNoms } from "./validation.js";

const listePlantes = document.getElementById("plantsContainer");
const formulaire = document.getElementById("plantForm");
const fenetreFormulaire = document.getElementById("plantModal");

let plantes = [];
let idModifie = null;


// Met à jour la liste après une action.
function actualiserListe() {
    afficherPlantes(plantes);
}


// Ferme le formulaire et efface ses champs.
function fermerFormulaire() {
    fenetreFormulaire.hidden = true;
    formulaire.reset();
    idModifie = null;

    document.getElementById("formTitle").textContent = "Ajouter une plante";
    document.getElementById("submitBtn").textContent = "Ajouter";
    document.getElementById("cancelBtn").hidden = true;

    afficherMessageForm("");
}


// Ouvre le formulaire pour ajouter une plante.
function ouvrirAjout() {
    fermerFormulaire();
    fenetreFormulaire.hidden = false;
}


// Charge les plantes au démarrage.
async function chargerApplication() {
    try {
        plantes = await chargerPlantes();
        actualiserListe();
    } catch {
        listePlantes.innerHTML = "<p class='rounded bg-red-50 p-4 text-red-800'>Impossible de charger les plantes. Ouvrez le projet avec Live Server.</p>";
    }
}


// Ajoute une plante ou enregistre les changements.
function enregistrerPlante(event) {
    // Le navigateur envoie event quand le formulaire est envoyé.
    event.preventDefault();

    const nom = document.getElementById("name").value.trim();
    const nomScientifique = document.getElementById("scientificName").value.trim();
    const erreur = verifierNoms(nom, nomScientifique);

    if (erreur) {
        afficherMessageForm(erreur);
        return;
    }

    const plante = {
        id: idModifie || Date.now(),
        name: nom,
        scientificName: nomScientifique,
        category: document.getElementById("category").value,
        exposition: document.getElementById("exposition").value,
        watering: document.getElementById("watering").value,
        quantity: Number(document.getElementById("quantity").value),
        price: Number(document.getElementById("price").value),
        image: document.getElementById("image").value.trim()
    };

    if (idModifie === null) {
        plantes.push(plante);
    } else {
        for (let i = 0; i < plantes.length; i++) {
            if (String(plantes[i].id) === String(idModifie)) {
                plantes[i] = plante;
            }
        }
    }

    actualiserListe();
    fermerFormulaire();
}


// Modifie la plante choisie.
function modifierPlante(id) {
    const plante = plantes.find(function (element) {
        return String(element.id) === id;
    });

    if (!plante) {
        return;
    }

    idModifie = plante.id;

    document.getElementById("name").value = plante.name;
    document.getElementById("scientificName").value = plante.scientificName;
    document.getElementById("category").value = plante.category;
    document.getElementById("exposition").value = plante.exposition;
    document.getElementById("watering").value = plante.watering || "Modéré";
    document.getElementById("quantity").value = plante.quantity;
    document.getElementById("price").value = plante.price;
    document.getElementById("image").value = plante.image || "";

    document.getElementById("formTitle").textContent = "Modifier une plante";
    document.getElementById("submitBtn").textContent = "Enregistrer";
    document.getElementById("cancelBtn").hidden = false;

    fenetreFormulaire.hidden = false;
}


// Gère les clics sur les boutons des cartes.
function gererClicCarte(event) {
    // event indique le bouton cliqué.
    const bouton = event.target.closest("button");

    if (!bouton) {
        return;
    }

    if (bouton.dataset.edit) {
        modifierPlante(bouton.dataset.edit);
    }

    if (bouton.dataset.delete) {
        const confirmer = confirm("Voulez-vous supprimer cette plante ?");

        if (confirmer) {
            plantes = plantes.filter(function (plante) {
                return String(plante.id) !== bouton.dataset.delete;
            });

            actualiserListe();
        }
    }
}


// Cherche la météo de la ville saisie.
async function chercherMeteo() {
    const ville = document.getElementById("cityInput").value.trim();

    if (!ville) {
        afficherMessageMeteo("Entrez le nom d'une ville.");
        return;
    }

    afficherMessageMeteo("Chargement de la météo...");

    try {
        const resultat = await chargerMeteo(ville);
        const meteo = resultat.meteo;
        const conseil = conseilArrosage(meteo);
        const texte = resultat.ville.name + " : " + meteo.temperature_2m
            + " °C, vent " + meteo.wind_speed_10m + " km/h, pluie "
            + meteo.precipitation + " mm. " + conseil;

        afficherMessageMeteo(texte);
    } catch (erreur) {
        if (erreur.message === "ville") {
            afficherMessageMeteo("Ville introuvable. Vérifiez son nom.");
        } else {
            afficherMessageMeteo("Météo indisponible. Vérifiez votre connexion.");
        }
    }
}


// Lance la météo si on appuie sur Entrée.
function gererEntree(event) {
    if (event.key === "Enter") {
        chercherMeteo();
    }
}


// Ferme le formulaire si on clique sur le fond gris.
function fermerAvecFond(event) {
    if (event.target === fenetreFormulaire) {
        fermerFormulaire();
    }
}


// Charge les plantes depuis le fichier JSON.
chargerApplication();


// Quand le formulaire est envoyé.
formulaire.addEventListener("submit", enregistrerPlante);


// Quand on clique sur une carte de plante.
listePlantes.addEventListener("click", gererClicCarte);


// Quand on clique sur Ajouter.
document.getElementById("openFormBtn").addEventListener("click", ouvrirAjout);


// Quand on clique sur Annuler.
document.getElementById("cancelBtn").addEventListener("click", fermerFormulaire);


// Quand on clique sur le bouton de fermeture.
document.getElementById("closeModalBtn").addEventListener("click", fermerFormulaire);


// Quand on clique sur Rechercher pour la météo.
document.getElementById("weatherBtn").addEventListener("click", chercherMeteo);


// Quand on appuie sur une touche dans le champ Ville.
document.getElementById("cityInput").addEventListener("keydown", gererEntree);


// Quand le texte de recherche change.
document.getElementById("searchInput").addEventListener("input", actualiserListe);


// Quand on choisit une catégorie.
document.getElementById("categoryFilter").addEventListener("change", actualiserListe);


// Quand on change le tri.
document.getElementById("sortSelect").addEventListener("change", actualiserListe);


// Quand on clique sur le fond gris.
fenetreFormulaire.addEventListener("click", fermerAvecFond);

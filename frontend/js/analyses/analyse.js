const detail = document.getElementById('analyse-detail');
const message = document.getElementById('message');
const formDecision = document.getElementById('decision-form');
const suggestionBtn = document.getElementById('suggestion-btn');

const idAnalyse = Number(window.location.pathname.split('/')[2]);

function ajouterTitre(texte) {
    const titre = document.createElement('h2');
    titre.className = 'title is-4 mt-5';
    titre.textContent = texte;
    detail.appendChild(titre);
}

function ajouterListe(txtTitre, elements) {
    const titre = document.createElement('h3');
    titre.className = 'title';
    titre.textContent = txtTitre;
    detail.appendChild(titre);

    const liste = document.createElement('ul');

    for (const e of elements) {
        const item = document.createElement('li');
        item.textContent = e;
        liste.appendChild(item);
    }

    detail.appendChild(liste);
}

function ajouterLigne(titre, valeur) {
    const p = document.createElement('p');
    p.textContent = `${titre} : ${valeur ?? '—'}`;
    detail.appendChild(p);
}

async function load() {
    const response = await fetch(`/api/analyses/${idAnalyse}`);
    const analyse = await response.json();

    if (!response.ok) {
        throw new Error(analyse.error || `Erreur HTTP ${response.status}`);
    }
    detail.replaceChildren();
    suggestionBtn.hidden = true;
    formDecision.hidden = true;

    // titre + btn de retour
    document.getElementById('titre-analyse').textContent = `Analyse #${analyse.id} — Incident #${analyse.id_incident}`;
    document.getElementById('retour-historique').href = `/incidents/${analyse.id_incident}/analyses`;

    ajouterTitre('Évaluation initiale du technicien');
    ajouterLigne('Date', analyse.creer_a);
    ajouterLigne('Catégorie', analyse.categorie);
    ajouterLigne('Priorité', analyse.priorite);
    ajouterLigne('Justification', analyse.justification);
    ajouterTitre('Contexte conservé');
    ajouterLigne('Incident', analyse.contexte.incident.titre);
    ajouterLigne('Description', analyse.contexte.incident.description);
    ajouterLigne('Équipement', analyse.contexte.equipement.nom);
    ajouterLigne('Localisation', analyse.contexte.equipement.localisation);

    const ia = analyse.suggestion_ia;
    ajouterTitre('Suggestion Gemini');
    if (!ia) {
        ajouterLigne('État', 'Aucune suggestion enregistrée');
        suggestionBtn.hidden = false;
        return;
    }

    ajouterLigne('Catégorie', ia.categorie_ia);
    ajouterLigne('Priorité', ia.priorite_ia);
    ajouterListe('Causes possibles', ia.causes_ia);
    ajouterListe('Vérifications recommandées', ia.verification_ia);
    ajouterLigne('Justification', ia.justification_ia);

    const decision = Boolean(ia.categorie_finale && ia.priorite_finale && ia.justification_finale);

    if (decision) {
        ajouterTitre('Décision finale du technicien');
        ajouterLigne('Catégorie', ia.categorie_finale);
        ajouterLigne('Priorité', ia.priorite_finale);
        ajouterLigne('Justification', ia.justification_finale);
        formDecision.hidden = true;
    } else {
        formDecision.hidden = false;
        document.getElementById('categorie-finale').value = ia.categorie_ia;
        document.getElementById('priorite-finale').value = ia.priorite_ia;
    }
}

formDecision.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
        const data = Object.fromEntries(new FormData(formDecision));

        const response = await fetch(`/api/analyses/${idAnalyse}/decision`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const resultat = await response.json();

        if (!response.ok) {
            throw new Error(resultat.error || `Erreur HTTP ${response.status}`);
        }

        message.textContent = 'Décision finale enregistrée.';
        message.className = 'notification is-success';
        message.hidden = false;

        await load();
    } catch (err) {
        message.textContent = err.message;
        message.className = 'notification is-danger';
        message.hidden = false;
    }
});

suggestionBtn.addEventListener('click', async () => {
    suggestionBtn.disabled = true;
    suggestionBtn.classList.add('is-loading');

    try {
        const response = await fetch(`/api/analyses/${idAnalyse}/suggestion-ia`, {
            method: 'POST'
        });
        const resultat = await response.json();

        if (!response.ok) {
            throw new Error(resultat.error || `Erreur HTTP ${response.status}`);
        }

        await load();
    } catch (err) {
        message.textContent = err.message;
        message.className = 'notification is-danger';
        message.hidden = false;
    } finally {
        suggestionBtn.disabled = false;
        suggestionBtn.classList.remove('is-loading');
    }
});

load().catch(err => {
    message.textContent = err.message;
    message.hidden = false;
});

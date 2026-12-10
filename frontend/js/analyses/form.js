const formAnalyse = document.getElementById('analyse-form');
const message = document.getElementById('message');

const idIncident = Number(window.location.pathname.split('/')[2])
let analyseId;
let idTechnicien;

// titre + btn de retour
document.getElementById('incident-id').textContent = ` #${idIncident}`;
document.getElementById('retour-historique').href = `/incidents/${idIncident}/analyses`;



function afficherMessage(texte, type = "is-danger") {
        message.textContent = texte;
        message.className = `notification ${type}`;
        message.hidden = false;
}

async function load(url, options) {
    const response = await fetch(url, options);
    const resultat = await response.json();

    if (!response.ok) {
        throw new Error(resultat.error || `Erreur HTTP ${response.status}`);
    }

    return resultat;
}


formAnalyse.addEventListener('submit', async (e) => {
    e.preventDefault();

    try {
        const data = Object.fromEntries(new FormData(formAnalyse));

        const analyse = await load(`/api/incidents/${idIncident}/analyses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                categorie: data.categorie,
                priorite: data.priorite,
                justification: data.justification
            })
        });

        analyseId = analyse.id;
        formAnalyse.hidden = true;

        window.location.href = `/analyses/${analyse.id}`;
        afficherMessage('Évaluation enregistrée.', 'is-success');
    } catch (err) {
        afficherMessage(err.message);
    }
})



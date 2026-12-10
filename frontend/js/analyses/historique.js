const idIncident = Number(window.location.pathname.split('/')[2]);
const historiqueListe = document.getElementById('historique-liste');
const message = document.getElementById('message');

document.getElementById('nouvelle-analyse').href =`/incidents/${idIncident}/analyse`;

async function load() {
    const reponse = await fetch(`/api/incidents/${idIncident}/analyses`);
    const analyses = await reponse.json();

    if (!reponse.ok) {
        throw new Error(analyses.error || `Erreur HTTP ${reponse.status}`);
    }

    historiqueListe.replaceChildren();

    if (analyses.length === 0) {
        historiqueListe.textContent = 'Aucune analyse pour cet incident.';
        return;
    }

    for (let i = 0; i< analyses.length; i++) {
        const analyse = analyses[i];
        const btn = document.createElement("button");
        btn.type = 'button';
        btn.className = 'button mb-2';
        const date = new Date(analyse.creer_a).toLocaleString('fr-FR')

        btn.textContent = `#${i + 1} — ${analyse.categorie} / ${analyse.priorite} — ${date}` ;

        btn.addEventListener('click', () => {
            window.location.href = `/analyses/${analyse.id}`;
        });

        historiqueListe.appendChild(btn);
        historiqueListe.appendChild(document.createElement('br'));
    }


}


load().catch(err => {
    message.textContent = err.message;
    message.hidden = false;
});
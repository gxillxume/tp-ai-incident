const form = document.getElementById('incidents-form');
const message = document.getElementById('message');
const title = document.querySelector('h2');
const submitBtn = document.getElementById('submit-btn');
const deleteBtn = document.getElementById('delete-btn');
const cancelBtn = document.getElementById('cancel-btn');
const equipementSelect = document.getElementById('equipement_id');
const localisationInput = document.getElementById('localisation');

const path = window.location.pathname.split('/');
const isEditing = path[3] === 'modifier';
const incidentId = isEditing ? path[2] : null;
let defaultValues = null;
const equipementLocalisations = new Map();

function showMessage(text, type = 'danger') {
    message.hidden = false;
    message.className = `notification is-${type}`;
    message.textContent = text;
}

async function readResponse(response, fallbackMessage) {
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || fallbackMessage);
    }
    return result;
}

async function loadEquipements() {
    const response = await fetch('/api/equipements');
    const equipements = await readResponse(response, 'Impossible de charger les équipements');

    for (const equipement of equipements) {
        const option = document.createElement('option');
        option.value = equipement.id;
        option.textContent = `${equipement.nom} (${equipement.type})`;
        equipementSelect.appendChild(option);
        equipementLocalisations.set(String(equipement.id), equipement.localisation);
    }
}

equipementSelect.addEventListener('change', () => {
    if (!incidentId) {
        localisationInput.value = equipementLocalisations.get(equipementSelect.value) || '';
    }
});

async function loadIncident() {
    const response = await fetch(`/api/incidents/${incidentId}`);
    const incident = await readResponse(response, 'Impossible de charger l’incident');

    for (const [key, value] of Object.entries(incident)) {
        if (form.elements[key]) {
            form.elements[key].value = value;
        }
    }
    defaultValues = Object.fromEntries(new FormData(form));
}

async function initialize() {
    await loadEquipements();

    if (!incidentId) return;

    title.textContent = 'Modifier un incident';
    submitBtn.textContent = 'Enregistrer';
    deleteBtn.hidden = false;
    await loadIncident();
}

initialize().catch((error) => showMessage(error.message));

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.equipement_id = Number(data.equipement_id);

    try {
        const response = await fetch(incidentId ? `/api/incidents/${incidentId}` : '/api/incidents', {
            method: incidentId ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        await readResponse(response, 'Impossible d’enregistrer l’incident');

        showMessage(incidentId ? 'Incident modifié avec succès' : 'Incident ajouté avec succès', 'success');
        if (incidentId) {
            defaultValues = Object.fromEntries(new FormData(form));
        } else {
            form.reset();
        }
    } catch (error) {
        showMessage(error.message);
    }
});

deleteBtn.addEventListener('click', async () => {
    if (!incidentId || !confirm('Supprimer cet incident ?')) return;

    try {
        const response = await fetch(`/api/incidents/${incidentId}`, { method: 'DELETE' });
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || 'Impossible de supprimer l’incident');
        }
        window.location.href = '/incidents';
    } catch (error) {
        showMessage(error.message);
    }
});

cancelBtn.addEventListener('click', () => {
    if (!incidentId) {
        form.reset();
        return;
    }

    if (!defaultValues) return;
    for (const [key, value] of Object.entries(defaultValues)) {
        if (form.elements[key]) {
            form.elements[key].value = value;
        }
    }
});


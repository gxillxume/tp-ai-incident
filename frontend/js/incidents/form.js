const form = document.getElementById('incidents-form');
const message = document.getElementById('message');
const title = document.querySelector('h2');
const submitBtn = document.getElementById('submit-btn');
const deleteBtn = document.getElementById('delete-btn');
const cancelBtn = document.getElementById('cancel-btn');
const equipementSelect = document.getElementById('equipement_id');
const localisationInput = document.getElementById('localisation');
const notificationsToggle = document.getElementById('notifications-toggle');
const notificationsKey = 'incident-notifications-enabled'; // cle utiliser pour le storage local si activer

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
        if (!incidentId && 'Notification' in window && Notification.permission === 'granted' && localStorage.getItem(notificationsKey) === 'true') {
            new Notification('Incident créé', {
                body: `L’incident « ${data.titre} » a été enregistré.`
            });
        }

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

if (!('Notification' in window)) {
    notificationsToggle.disabled = true;
} else {
    notificationsToggle.checked = Notification.permission === 'granted' && localStorage.getItem(notificationsKey) === 'true';
}

notificationsToggle.addEventListener('click', async () => {
    if (!notificationsToggle.checked) {
        localStorage.setItem(notificationsKey, 'false');
        showMessage('Notifications désactivées.', 'warning');
        return;
    }

    try {
        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
            localStorage.setItem(notificationsKey, 'true');
            showMessage('Notifications activées.', 'success');
        } else {
            notificationsToggle.checked = false;
            localStorage.setItem(notificationsKey, 'false');
            showMessage('Permission de notification non accordée.', 'warning');
        }
    } catch (error) {
        notificationsToggle.checked = false;
        localStorage.setItem(notificationsKey, 'false');
        showMessage(error.message);
    }
})

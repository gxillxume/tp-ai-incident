const statusLabels = [
    { key: 'nouveaux', label: 'Ouverts' },
    { key: 'enAnalyse', label: 'En cours' },
    { key: 'planifies', label: 'Planifiés' },
    { key: 'resolus', label: 'Résolus' }
];

const message = document.getElementById('dashboard-message');
const content = document.getElementById('dashboard-content');
const refreshButton = document.getElementById('refresh-dashboard');

function renderBars(container, items, labelKey, countKey) {
    container.replaceChildren();

    if (items.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'has-text-grey';
        empty.textContent = 'Aucune donnée à afficher.';
        container.appendChild(empty);
        return;
    }

    const maximum = Math.max(...items.map((item) => item[countKey]), 1);
    for (const item of items) {
        const row = document.createElement('div');
        row.className = 'columns is-mobile is-vcentered mb-2';

        const label = document.createElement('div');
        label.className = 'column is-3';
        label.textContent = item[labelKey];

        const barColumn = document.createElement('div');
        barColumn.className = 'column';
        const bar = document.createElement('progress');
        bar.className = 'progress is-primary mb-0';
        bar.max = maximum;
        bar.value = item[countKey];
        bar.textContent = `${item[countKey]} incidents`;
        bar.setAttribute('aria-label', `${item[labelKey]} : ${item[countKey]} incidents`);
        barColumn.appendChild(bar);

        const count = document.createElement('div');
        count.className = 'column is-1 has-text-right has-text-weight-semibold';
        count.textContent = item[countKey].toLocaleString('fr-CA');

        row.append(label, barColumn, count);
        container.appendChild(row);
    }
}

function renderDashboard(stats) {
    document.getElementById('total-incidents').textContent =
        stats.totalIncidents.toLocaleString('fr-CA');
    document.getElementById('total-analyses').textContent =
        stats.analysesIAEffectuees.toLocaleString('fr-CA');
    document.getElementById('category-agreements').textContent =
        stats.accordsTechnicienIA.categorie.toLocaleString('fr-CA');
    document.getElementById('priority-agreements').textContent =
        stats.accordsTechnicienIA.priorite.toLocaleString('fr-CA');

    const statusItems = statusLabels.map(({ key, label }) => ({
        label,
        count: stats.incidentsParStatut[key]
    }));
    renderBars(document.getElementById('status-chart'), statusItems, 'label', 'count');
    renderBars(
        document.getElementById('category-chart'),
        stats.repartition.parCategorie,
        'categorie',
        'nombre'
    );
    renderBars(
        document.getElementById('priority-chart'),
        stats.repartition.parPriorite,
        'priorite',
        'nombre'
    );
}

async function loadDashboard() {
    refreshButton.classList.add('is-loading');
    message.className = 'notification is-info is-light';
    message.classList.remove('is-hidden');
    message.textContent = 'Chargement des données…';

    try {
        const response = await fetch('/api/dashboard');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const stats = await response.json();
        renderDashboard(stats);
        content.classList.remove('is-hidden');
        message.classList.add('is-hidden');
    } catch (error) {
        console.error('Échec du chargement du tableau de bord :', error);
        content.classList.add('is-hidden');
        message.className = 'notification is-danger is-light';
        message.classList.remove('is-hidden');
        message.textContent = 'Impossible de charger les données. Réessayez.';
    } finally {
        refreshButton.classList.remove('is-loading');
    }
}

refreshButton.addEventListener('click', loadDashboard);
loadDashboard();

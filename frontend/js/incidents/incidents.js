const API = '/api/incidents'

const dropdowns = document.querySelectorAll(".dropdown");
const incidentsListe = document.getElementById("incidents-list")
const message = document.getElementById("message")
const filters = { priorite: '', status: '' }

dropdowns.forEach((dropdown) => {
    const button = dropdown.querySelector(".dropdown-trigger button");
    button.addEventListener("click", (event) => {
        event.stopPropagation();
        const shouldOpen = !dropdown.classList.contains("is-active");

        dropdowns.forEach((openDropdown) => {
            openDropdown.classList.remove("is-active");
            openDropdown.querySelector(".dropdown-trigger button").setAttribute("aria-expanded", "false");
        });

        dropdown.classList.toggle("is-active", shouldOpen);
        button.setAttribute("aria-expanded", String(shouldOpen));
    });

    dropdown.querySelectorAll(".dropdown-item").forEach((item) => {
        item.addEventListener("click", (event) => {
            event.preventDefault();
            const filter = dropdown.dataset.filter;
            const value = item.dataset.filterValue;
            filters[filter] = value;

            const label = filter === 'priorite' ? 'Priorité' : 'Statut';
            const emptyLabel = filter === 'priorite' ? 'Toutes' : 'Tous';
            button.querySelector('span').textContent = `${label}: ${value || emptyLabel}`;

            dropdown.classList.remove("is-active");
            button.setAttribute("aria-expanded", "false");
            message.hidden = true;
            load(filters);
        });
    });
});

document.addEventListener("click", () => {
    dropdowns.forEach((dropdown) => {
        dropdown.classList.remove("is-active");
        dropdown.querySelector(".dropdown-trigger button").setAttribute("aria-expanded", "false");
    });
});

let timer; // id du setTimeout (debounce)
let controller; // AbortController, permet d'annuler la requete en cours

function render(incidents) {
    incidentsListe.innerHTML = '';
    if (incidents.length === 0) {
        incidentsListe.innerHTML = `<tr class="aucun-resultat-recherche"><td colspan="10">Aucun résultat</td></tr>`;
        return
    }
    // passe chaque equipement, va chercher leur data et creer une row avec.
    for (const i of incidents) {
        const tr = document.createElement('tr');
        const item = [i.id, i.equipement_id, i.titre, i.description, i.categorie, i.priorite, i.status, i.localisation, i.date.slice(0, 16)];

        for (const value of item) {
            const td = document.createElement('td');
            
            td.textContent = value ?? '';
            tr.appendChild(td);
        }
        // créer le bouton de modification
        const actionTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'actions';
        const modifyBtn = document.createElement('button');
        modifyBtn.className = 'button is-small';
        modifyBtn.type = 'button';
        modifyBtn.title = 'Modifier';
        // image vient de https://remixicon.com/icon/edit-line
        modifyBtn.innerHTML = `
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="rgb(255, 255, 255)"
                aria-hidden="true"
            >
                <path d="M6.41421 15.89L16.5563 5.74785L15.1421 4.33363L5 14.4758V15.89H6.41421ZM7.24264 17.89H3V13.6473L14.435 2.21231C14.8256 1.82179 15.4587 1.82179 15.8492 2.21231L18.6777 5.04074C19.0682 5.43126 19.0682 6.06443 18.6777 6.45495L7.24264 17.89ZM3 19.89H21V21.89H3V19.89Z"></path>
            </svg>
        `;
        modifyBtn.addEventListener('click', () => {
            window.location.href = `/incidents/${i.id}/modifier`;
        });

        const analysesBtn = document.createElement('a');
        analysesBtn.className = 'button is-small is-link';
        analysesBtn.href = `/incidents/${i.id}/analyses`;
        analysesBtn.textContent = 'Analyses';

        actionsDiv.append(modifyBtn, analysesBtn)
        actionTd.appendChild(actionsDiv);

        tr.appendChild(actionTd);
        incidentsListe.appendChild(tr);
    }
}

async function load(query = {}) {
    controller?.abort(); // annule la requete si elle existe encore
    controller = new AbortController() // creer un nv controller pour CETTE requete
    try {
        const params = new URLSearchParams(
            Object.entries(query).filter(([, value]) => value !== '')
        );
        const queryString = params.toString();
        const response = await fetch(
            `${API}${queryString ? `?${queryString}` : ''}`,
            {
                signal: controller.signal // add le signal pour abort
            }
        );
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`, {cause: response.message});

        }
        const result = await response.json();
        render(result);
        message.hidden = true;
    } catch (err) {
        if (err.name !== 'AbortError') { // ignore les erreurs de NOTRE abort(), erreur voulu
            message.textContent = "Chargement des incidents échoué. Réessayez."
            message.hidden = false
        }
    }
}

load()

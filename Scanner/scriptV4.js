// Recherche et tri des cartes du rapport
const COLUMNS = {
    accounts:   ["Account"],
    processes:  ["Process", "Started", "Threads"],
    pca:        ["Path"],
    activities: ["Alert", "Date", "Path", "Action"]
};
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

// "07/12/2026 18:00:10" -> "20261207 18:00:10" pour trier chronologiquement
function sortKey(cell) {
    if (!cell) return "";
    if (cell.querySelector(".fa-triangle-exclamation")) return "1";
    return cell.textContent.trim().replace(/^(\d\d)\/(\d\d)\/(\d{4})/, "$3$2$1");
}

function addSearch(card, items) {
    const box = document.createElement("div");
    box.className = "search";
    const count = document.createElement("span");
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "Search";
    input.setAttribute("aria-label", "Search in " + card.querySelector("h2").textContent);
    box.append(count, input);
    card.querySelector(".card-header").append(box);

    const texts = items.map(item => item.textContent.replace(/\s+/g, " ").toLowerCase());
    input.addEventListener("input", () => {
        const query = input.value.trim().toLowerCase();
        let shown = 0;
        items.forEach((item, i) => {
            item.hidden = !texts[i].includes(query);
            if (!item.hidden) shown++;
        });
        count.textContent = query ? shown + " / " + items.length : "";
    });
}

function addSort(table, names) {
    const body = table.tBodies[0];
    const original = [...body.rows];
    const head = table.createTHead().insertRow();

    names.forEach((name, column) => {
        const th = document.createElement("th");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name === "Alert" ? "⚠" : name;
        button.title = "Sort by " + name.toLowerCase();
        th.append(button);
        head.append(th);

        // Clics successifs : croissant, décroissant, ordre d'origine
        button.addEventListener("click", () => {
            const current = th.getAttribute("aria-sort");
            const next = current === null ? "ascending" : current === "ascending" ? "descending" : null;
            [...head.cells].forEach(cell => cell.removeAttribute("aria-sort"));
            let rows = original;
            if (next) {
                th.setAttribute("aria-sort", next);
                const direction = next === "ascending" ? 1 : -1;
                rows = [...original].sort((a, b) =>
                    direction * collator.compare(sortKey(a.cells[column]), sortKey(b.cells[column])));
            }
            const fragment = document.createDocumentFragment();
            fragment.append(...rows);
            body.append(fragment);
        });
    });
}

const detections = document.querySelector(".detections");
if (detections) {
    const items = [...detections.querySelectorAll(".detection")];
    if (items.length) addSearch(detections, items);
}

for (const [name, columns] of Object.entries(COLUMNS)) {
    const card = document.querySelector("." + name);
    const table = card && card.querySelector("table");
    if (!table || !table.tBodies[0] || !table.tBodies[0].rows.length) continue;
    // Pas de recherche ni de tri sur un tableau vide
    if (table.tBodies[0].rows[0].textContent.trim() === "Nothing Found") continue;
    addSearch(card, [...table.tBodies[0].rows]);
    addSort(table, columns);
}

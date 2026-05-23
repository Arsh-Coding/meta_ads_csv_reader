const fileInput = document.getElementById("csvFile");
const filtersDiv = document.getElementById("filters");
const leadContainer = document.getElementById("leadContainer");
const searchInput = document.getElementById("searchInput");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const copyVisibleBtn = document.getElementById("copyVisibleBtn");

let allData = [];
let filteredData = [];

let originalFields = [];
let selectedFields = [];

let visibleLeads = 20;

fileInput.addEventListener("change", handleFile);
searchInput.addEventListener("input", handleSearch);
loadMoreBtn.addEventListener("click", loadMore);

copyVisibleBtn.addEventListener("click", copyVisibleLeads);
copyBtn.addEventListener("click", copyAllFiltered);

function handleFile(event) {

    const file = event.target.files[0];

    if (!file) return;

    Papa.parse(file, {

        header: true,
        skipEmptyLines: true,

        delimiter: "\t",



        complete: function (results) {

            allData = results.data;
            filteredData = [...allData];

            originalFields = Object.keys(results.data[0]);
            selectedFields = [...originalFields];

            generateFilters();
            renderLeads();
        }
    });
}

function generateFilters() {

    filtersDiv.innerHTML = "";

    originalFields.forEach(field => {

        const label = document.createElement("label");
        label.className = "filter-item";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = true;

        checkbox.addEventListener("change", () => {

            if (checkbox.checked) {

                selectedFields = originalFields.filter(f =>
                    selectedFields.includes(f) || f === field
                );

            } else {

                selectedFields = selectedFields.filter(f => f !== field);
            }

            renderLeads();
        });

        label.appendChild(checkbox);
        label.append(" " + cleanTitle(field));

        filtersDiv.appendChild(label);
    });
}

function renderLeads() {

    leadContainer.innerHTML = "";

    filteredData.slice(0, visibleLeads).forEach((row, index) => {

        const card = document.createElement("div");
        card.className = "lead-card";

        let cardHTML = `
            <div class="lead-title">
                Lead #${index + 1}
            </div>
        `;

        selectedFields.forEach(field => {

            const value = row[field];

            if (!value || value.trim() === "") return;

            cardHTML += `
                <div class="field">
                    <div class="field-title">
                        ${cleanTitle(field)}
                    </div>

                    <div class="field-value">
                        ${value}
                    </div>
                </div>
            `;
        });

        cardHTML += `
            <button class="copy-single-btn">
                Copy Lead
            </button>
        `;

        card.innerHTML = cardHTML;

        const copySingleBtn = card.querySelector(".copy-single-btn");

        copySingleBtn.addEventListener("click", () => {
            navigator.clipboard.writeText(card.innerText);
        });

        leadContainer.appendChild(card);
    });

    loadMoreBtn.style.display =
        visibleLeads >= filteredData.length
            ? "none"
            : "block";
}

function handleSearch(e) {

    const search = e.target.value.toLowerCase();

    filteredData = allData.filter(row => {

        return Object.values(row).some(value =>
            String(value).toLowerCase().includes(search)
        );
    });

    visibleLeads = 20;

    renderLeads();
}

function loadMore() {

    visibleLeads += 20;

    renderLeads();
}

function copyAllFiltered() {

    let text = "";

    filteredData.forEach((row, index) => {

        text += `LEAD #${index + 1}\n\n`;

        selectedFields.forEach(field => {

            const value = row[field];

            if (!value || value.trim() === "") return;

            text += `${cleanTitle(field)}\n`;
            text += `${value}\n\n`;
        });

        text += "====================\n\n";
    });

    navigator.clipboard.writeText(text);

    copyBtn.innerText = "Copied!";

    setTimeout(() => {
        copyBtn.innerText = "Copy Filtered Leads";
    }, 1500);
}

function cleanTitle(text) {

    return text
        .replace(/_/g, " ")
        .replace(/\?/g, "")
        .trim();
}

function copyVisibleLeads() {

    let text = "";

    filteredData
        .slice(0, visibleLeads)
        .forEach((row, index) => {

            text += `LEAD #${index + 1}\n\n`;

            selectedFields.forEach(field => {

                const value = row[field];

                if (
                    value === null ||
                    value === undefined ||
                    String(value).trim() === ""
                ) return;

                text += `${cleanTitle(field)}\n`;
                text += `${value}\n\n`;
            });

            text += "====================\n\n";
        });

    navigator.clipboard.writeText(text);

    const originalText = copyVisibleBtn.innerText;

    copyVisibleBtn.innerText = "Copied!";

    setTimeout(() => {
        copyVisibleBtn.innerText = originalText;
    }, 1500);
}
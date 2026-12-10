
// =============================
// GET HTML ELEMENTS
// =============================

const xInput = document.getElementById("x");
const yInput = document.getElementById("y");
const zInput = document.getElementById("z");

const resultX = document.getElementById("resultX");
const resultY = document.getElementById("resultY");
const resultZ = document.getElementById("resultZ");

const roundedX = document.getElementById("roundedX");
const roundedZ = document.getElementById("roundedZ");

const calculateBtn = document.getElementById("calculate");
const copyBtn = document.getElementById("copy");
const copyCommandBtn = document.getElementById("copyCommand");

const toNetherBtn = document.getElementById("toNether");
const toOverworldBtn = document.getElementById("toOverworld");

const message = document.getElementById("message");
const historyList = document.getElementById("historyList");

let direction = "nether";

let lastX = null;
let lastY = null;
let lastZ = null;

let history = [];


// =============================
// LOAD SAVED HISTORY
// =============================

try {
    history = JSON.parse(
        localStorage.getItem("netherHistory") || "[]"
    );

    if (!Array.isArray(history)) history = [];

} catch {
    history = [];
}


// =============================
// THEME SWITCHER
// =============================

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("netherTheme") === "light") {
    document.body.classList.add("light");
    themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");

    themeToggle.textContent = light ? "🌙" : "☀️";

    localStorage.setItem(
        "netherTheme",
        light ? "light" : "dark"
    );

});


// =============================
// SWITCH DIMENSIONS
// =============================

toNetherBtn.addEventListener("click", () => {

    direction = "nether";

    toNetherBtn.classList.add("active");
    toOverworldBtn.classList.remove("active");

    resetResults();

});

toOverworldBtn.addEventListener("click", () => {

    direction = "overworld";

    toOverworldBtn.classList.add("active");
    toNetherBtn.classList.remove("active");

    resetResults();

});


// =============================
// SWAP BUTTON
// =============================

document.getElementById("swap").addEventListener("click", () => {

    if (direction === "nether") {
        toOverworldBtn.click();
    } else {
        toNetherBtn.click();
    }

});


// =============================
// RESET RESULTS
// =============================

function resetResults() {

    resultX.textContent = "---";
    resultY.textContent = "---";
    resultZ.textContent = "---";

    roundedX.textContent = "---";
    roundedZ.textContent = "Z: ---";

    lastX = null;
    lastY = null;
    lastZ = null;

    message.textContent = "";

}


// =============================
// FORMAT COORDINATES
// =============================

function formatCoordinate(value) {

    return Number(value.toFixed(3)).toString();

}


// =============================
// CALCULATE COORDINATES
// =============================

function calculate() {

    const x = xInput.value.trim();
    const y = yInput.value.trim();
    const z = zInput.value.trim();

    if (
        x === "" ||
        z === "" ||
        !Number.isFinite(Number(x)) ||
        !Number.isFinite(Number(z)) ||
        (y !== "" && !Number.isFinite(Number(y)))
    ) {

        message.textContent =
            "Please enter valid X and Z coordinates.";

        return;

    }

    const sourceX = Number(x);
    const sourceZ = Number(z);

    const factor = direction === "nether" ? 1 / 8 : 8;

    lastX = sourceX * factor;
    lastZ = sourceZ * factor;

    lastY = y === "" ? null : Number(y);


    // DISPLAY RESULTS

    resultX.textContent = formatCoordinate(lastX);
    resultZ.textContent = formatCoordinate(lastZ);

    resultY.textContent =
        lastY === null ? "Not entered" : lastY;


    // NEAREST BLOCK

    roundedX.textContent = Math.round(lastX);
    roundedZ.textContent = "Z: " + Math.round(lastZ);

    message.textContent =
        "Coordinates calculated successfully!";


    // SAVE HISTORY

    addHistory(x, y, z, lastX, lastY, lastZ);

}


// CALCULATE BUTTON

calculateBtn.addEventListener("click", calculate);


// =============================
// EXAMPLE COORDINATES
// =============================

document.getElementById("example").addEventListener("click", () => {

    direction = "nether";

    toNetherBtn.classList.add("active");
    toOverworldBtn.classList.remove("active");

    xInput.value = 800;
    yInput.value = 70;
    zInput.value = -400;

    calculate();

});


// =============================
// HISTORY
// =============================

function saveHistory() {

    localStorage.setItem(
        "netherHistory",
        JSON.stringify(history)
    );

}


function addHistory(x, y, z, convertedX, convertedY, convertedZ) {

    const entry = {

        x: x,
        y: y,
        z: z,

        convertedX: formatCoordinate(convertedX),
        convertedY: convertedY,
        convertedZ: formatCoordinate(convertedZ),

        direction: direction,

        date: new Date().toLocaleString()

    };

    history.unshift(entry);

    if (history.length > 10) {
        history.pop();
    }

    saveHistory();

    renderHistory();

}


function renderHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML =
            "<li>No calculations yet.</li>";

        return;

    }

    history.forEach(item => {

        const li = document.createElement("li");

        const from = item.direction === "nether"
            ? "Overworld → Nether"
            : "Nether → Overworld";

        const description = document.createElement("span");

        description.textContent =
            `${from}: (${item.x}, ${item.z}) → ` +
            `(${item.convertedX}, ${item.convertedZ}) ` +
            `| ${item.date}`;

        const useButton = document.createElement("button");

        useButton.className = "small-copy";
        useButton.textContent = "USE";

        useButton.addEventListener("click", () => {

            direction = item.direction;

            toNetherBtn.classList.toggle(
                "active",
                direction === "nether"
            );

            toOverworldBtn.classList.toggle(
                "active",
                direction === "overworld"
            );

            xInput.value = item.x;
            yInput.value = item.y ?? "";
            zInput.value = item.z;

            calculate();

            document.getElementById("calculator")
                .scrollIntoView({ behavior: "smooth" });

        });

        li.appendChild(description);
        li.appendChild(useButton);

        historyList.appendChild(li);

    });

}

document.getElementById("clearHistory").addEventListener("click", () => {

    history = [];

    saveHistory();

    renderHistory();

});

renderHistory();


// =============================
// COPY FUNCTION
// =============================

async function copyText(text) {

    try {

        await navigator.clipboard.writeText(text);

        message.textContent = "Copied successfully!";

    } catch {

        message.textContent =
            "Copy unavailable. Please copy manually: " + text;

    }

}


// =============================
// COPY ALL COORDINATES
// =============================

copyBtn.addEventListener("click", () => {

    if (lastX === null || lastZ === null) {

        message.textContent = "Calculate coordinates first!";

        return;

    }

    let text =
        `X: ${formatCoordinate(lastX)}\n` +
        `Z: ${formatCoordinate(lastZ)}`;

    if (lastY !== null) {
        text += `\nY: ${lastY}`;
    }

    copyText(text);

});


// =============================
// COPY INDIVIDUAL COORDINATES
// =============================

document.querySelectorAll("[data-copy]").forEach(button => {

    button.addEventListener("click", () => {

        const coordinate = button.dataset.copy;

        if (lastX === null || lastZ === null) {

            message.textContent = "Calculate coordinates first!";

            return;

        }

        const value = coordinate === "x" ? lastX : lastZ;

        copyText(formatCoordinate(value));

    });

});


// =============================
// NEW: TELEPORT COMMAND
// =============================

copyCommandBtn.addEventListener("click", () => {

    if (lastX === null || lastZ === null) {

        message.textContent =
            "Calculate coordinates first!";

        return;

    }

    // Use nearest block coordinates

    const x = Math.floor(lastX);
    const z = Math.floor(lastZ);

    // Use entered Y or current relative height

    const y = lastY === null
        ? "~"
        : Math.floor(lastY);

    // Generate Minecraft command

    const command = `/tp @s ${x} ${y} ${z}`;

    // Copy command

    copyText(command);

});


// =============================
// PORTAL CHECKLIST
// =============================

const checkboxes = document.querySelectorAll(".portal-check");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

try {

    const savedChecks = JSON.parse(
        localStorage.getItem("portalChecklist") || "[]"
    );

    checkboxes.forEach((checkbox, index) => {

        checkbox.checked = savedChecks[index] === true;

    });

} catch {
    // Start with an empty checklist.
}


function updateChecklist() {

    const completed = [...checkboxes].filter(
        checkbox => checkbox.checked
    ).length;

    const total = checkboxes.length;

    const percentage = total === 0
        ? 0
        : (completed / total) * 100;

    progressBar.style.width = percentage + "%";

    progressText.textContent =
        `${completed} of ${total} steps completed.`;

    localStorage.setItem(
        "portalChecklist",
        JSON.stringify(
            [...checkboxes].map(checkbox => checkbox.checked)
        )
    );

}


checkboxes.forEach(checkbox => {

    checkbox.addEventListener("change", updateChecklist);

});

updateChecklist();


document.getElementById("resetChecklist").addEventListener("click", () => {

    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });

    updateChecklist();

});


// =============================
// NETHER DISTANCE CALCULATOR
// =============================

document.getElementById("calculateDistance")
    .addEventListener("click", () => {

        const input = document.getElementById("netherDistance");

        const result = document.getElementById("distanceResult");

        const distance = input.value.trim();

        if (
            distance === "" ||
            !Number.isFinite(Number(distance)) ||
            Number(distance) < 0
        ) {

            result.textContent = "Invalid distance";

            return;

        }

        const overworldDistance = Number(distance) * 8;

        result.textContent =
            overworldDistance.toLocaleString() + " blocks";

    });


// =============================
// ENTER KEY SUPPORT
// =============================

[xInput, yInput, zInput].forEach(input => {

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            calculate();
        }

    });

});

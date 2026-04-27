// ── State ──
let names = JSON.parse(localStorage.getItem('namePickerNames') || '[]');
let winner = null;
let isSpinning = false;
let spinMode = false;

// ── DOM refs ──
const nameInput     = document.getElementById('name-input');
const btnAdd        = document.getElementById('btn-add');
const namesSection  = document.getElementById('names-section');
const namesCount    = document.getElementById('names-count');
const namesList     = document.getElementById('names-list');
const spinSection   = document.getElementById('spin-section');
const btnSpin       = document.getElementById('btn-spin');
const resultSection = document.getElementById('result-section');
const resultLabel   = document.getElementById('result-label');
const resultName    = document.getElementById('result-name');
const btnAgain      = document.getElementById('btn-again');
const fullscreen    = document.getElementById('fullscreen-view');
const fsLabel       = document.getElementById('fs-label');
const fsName        = document.getElementById('fs-name');
const fsBtnAgain    = document.getElementById('fs-btn-again');

// ── Helpers ──
function saveNames() {
    localStorage.setItem('namePickerNames', JSON.stringify(names));
}

function renderNames() {
    namesList.innerHTML = '';
    names.forEach((name, i) => {
    const item = document.createElement('div');
    item.className = 'name-item';
    item.innerHTML = `
        <span>${name}</span>
        <button class="btn-remove" data-index="${i}" aria-label="Remove ${name}">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
        </svg>
        </button>`;
    namesList.appendChild(item);
    });

    const hasNames = names.length > 0;
    namesSection.style.display  = hasNames ? 'block' : 'none';
    spinSection.style.display   = hasNames ? 'block' : 'none';
    namesCount.textContent = `Current Names (${names.length})`;
}

function setDisplay(displayName, spinning, won) {
    // Inline result
    if (displayName || won) {
    resultSection.style.display = 'block';
    resultName.textContent = displayName || '';
    resultLabel.textContent = spinning ? 'Picking...' : 'Winner';
    btnAgain.style.display = (won && !spinning) ? 'inline-block' : 'none';
    } else {
    resultSection.style.display = 'none';
    }

    // Fullscreen
    if (spinning || won) {
    fullscreen.classList.add('active');
    fsName.textContent = displayName || '';
    fsLabel.textContent = spinning ? 'Picking...' : 'Winner';
    fsBtnAgain.style.display = (won && !spinning) ? 'inline-block' : 'none';

    // spinning icon on main button
    btnSpin.disabled = spinning;
    btnSpin.innerHTML = spinning
        ? `<span class="spinning-icon">✦</span> SPINNING...`
        : '🎲 PICK RANDOM NAME';
    } else {
    fullscreen.classList.remove('active');
    btnSpin.disabled = false;
    btnSpin.innerHTML = '🎲 PICK RANDOM NAME';
    }
}

// ── Actions ──
function addNames() {
    const val = nameInput.value.trim();
    if (!val) return;
    const newNames = val.split(/[\n,]+/).map(n => n.trim()).filter(n => n.length > 0);
    names = [...names, ...newNames];
    saveNames();
    renderNames();
    nameInput.value = '';
}

function removeName(index) {
    if (winner && names[index] === winner) {
    winner = null;
    setDisplay('', false, null);
    }
    names = names.filter((_, i) => i !== index);
    saveNames();
    renderNames();
}

function pickRandom() {
    if (names.length === 0 || isSpinning) return;
    isSpinning = true;
    winner = null;
    spinMode = true;

    const shuffleInterval = setInterval(() => {
    const r = Math.floor(Math.random() * names.length);
    setDisplay(names[r], true, null);
    }, 80);

    setTimeout(() => {
    clearInterval(shuffleInterval);
    const finalIndex = Math.floor(Math.random() * names.length);
    winner = names[finalIndex];
    isSpinning = false;
    setDisplay(winner, false, winner);
    }, 3000);
}

function reset() {
    winner = null;
    isSpinning = false;
    spinMode = false;
    setDisplay('', false, null);
    resultSection.style.display = 'none';
    fullscreen.classList.remove('active');
    btnSpin.disabled = false;
    btnSpin.innerHTML = '🎲 PICK RANDOM NAME';
}

// ── Event listeners ──
btnAdd.addEventListener('click', addNames);
nameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.ctrlKey) addNames();
});

namesList.addEventListener('click', e => {
    const btn = e.target.closest('.btn-remove');
    if (btn) removeName(Number(btn.dataset.index));
});

btnSpin.addEventListener('click', pickRandom);
btnAgain.addEventListener('click', reset);
fsBtnAgain.addEventListener('click', reset);

// ── Init ──
renderNames();
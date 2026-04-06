const ROWS = 4, COLS = 10;
const ZONES = ['A','B','C','D'];
const RATE = 30;

const INIT_OCC = [
  [false,true,true,false,false,true,false,true,false,false],
  [true,false,false,true,false,false,true,false,true,false],
  [false,false,true,false,true,false,false,true,false,true],
  [true,false,false,false,true,true,false,false,true,false]
];

const INIT_RES = [
  [false,false,false,false,false,false,false,false,false,false],
  [false,false,false,false,true,false,false,false,false,false],
  [false,false,false,false,false,false,false,false,false,false],
  [false,false,false,true,false,false,false,false,false,false]
];

let slots = [];


// Initialize Slots
function initSlots() {
    slots = [];

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            slots.push({
                id: ZONES[r] + (c + 1),
                row: r,
                col: c,
                zone: ZONES[r],
                occ: INIT_OCC[r][c],
                res: INIT_RES[r][c],
                onPath: false,
                isBest: false,
                vehicle: null
            });
        }
    }

    // Restore parked vehicles
    Object.entries(getParked()).forEach(([vid, info]) => {
        const s = slotById(info.slot);
        if (s) {
            s.occ = true;
            s.vehicle = vid;
        }
    });
}


// Slot Helpers
function slotAt(r, c) {
    return slots[r * COLS + c];
}

function slotById(id) {
    return slots.find(s => s.id === id);
}


// Filters
function freeSlots() {
    return slots.filter(s => !s.occ && !s.res);
}

function occSlots() {
    return slots.filter(s => s.occ);
}

function resSlots() {
    return slots.filter(s => s.res);
}


// UI Reset
function clearPaths() {
    slots.forEach(s => {
        s.onPath = false;
        s.isBest = false;
    });
}


// Local Storage
function getParked() {
    return JSON.parse(localStorage.getItem('sp_pk') || '{}');
}

function saveParked(p) {
    localStorage.setItem('sp_pk', JSON.stringify(p));
}


// Park Vehicle
function parkVehicle(vid, slotId, type) {
    const s = slotById(slotId);
    if (s) {
        s.occ = true;
        s.vehicle = vid;
    }

    const p = getParked();
    p[vid] = {
        slot: slotId,
        type,
        entry: new Date().toISOString()
    };

    saveParked(p);
}


// Exit Vehicle
function exitVehicle(vid) {
    const p = getParked();
    const info = p[vid];

    if (!info) return null;

    const now = new Date();
    const mins = Math.max(1, Math.round((now - new Date(info.entry)) / 60000));

    const fare = Math.max(30, Math.round((mins / 60) * RATE));

    const s = slotById(info.slot);
    if (s) {
        s.occ = false;
        s.vehicle = null;
    }

    delete p[vid];
    saveParked(p);

    return { slot: info.slot, mins, fare };
}


// Formatting
function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function fmtDur(m) {
    if (!m) return '—';
    return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h ' + (m % 60 ? m % 60 + 'm' : '');
}


// Random Plate Generator
function randPlate() {
    const states = ['TS','AP','KA','MH','DL','TN'];
    const s = states[Math.floor(Math.random() * 6)];

    const n = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');

    const l =
        String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
        String.fromCharCode(65 + Math.floor(Math.random() * 26));

    const d = Math.floor(Math.random() * 9000) + 1000;

    return `${s}-${n}-${l}-${d}`;
}


// Initialize
initSlots();
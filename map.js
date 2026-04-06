// map.js
// Visual Representation mapping to Smart Parking logic

document.addEventListener('DOMContentLoaded', () => {
    renderMapGrid();
});

let isAnimating = false;

function renderMapGrid() {
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';

    // Create slot divs
    slots.forEach(s => {
        let el = document.createElement('div');
        el.className = 'map-slot';
        el.id = 'map-node-' + s.id;
        el.setAttribute('data-id', s.id);
        el.setAttribute('data-zone', s.zone);
        
        if (s.occ) {
            el.classList.add('occupied');
            el.innerHTML = '<span class="map-slot-icon">&#128663;</span>';
        } else if (s.res) {
            el.classList.add('reserved');
            el.innerHTML = '<span class="map-slot-icon">R</span>';
        } else {
            el.classList.add('free');
            el.innerHTML = '<span class="map-slot-icon">P</span>';
        }
        
        grid.appendChild(el);
    });
}

function showMsg(msg, isError) {
    const el = document.getElementById('map-status-msg');
    el.textContent = msg;
    el.style.color = isError ? '#e74c3c' : '#27ae60';
    setTimeout(() => { if(el.textContent === msg) el.textContent = ''; }, 4000);
}

// Emulate a Car Parking
function onMapPark() {
    if (isAnimating) {
        showMsg('Please wait. Car is currently moving...', true);
        return;
    }
    
    // Find nearest from gate 0
    let res = findNearestSlot(0);
    
    if (!res) {
        showMsg('Parking Full! No available slots.', true);
        return;
    }

    isAnimating = true;
    const targetSlot = res.slot;
    const car = document.getElementById('animated-car');
    const pathNodes = res.pathIds.split(' → '); // "A1 → A2 → A3"

    showMsg('Dijkstra: Allocating ' + targetSlot.id + ' (Dist: ' + res.dist + ')', false);

    // Initial position at Gate
    const mapRect = document.getElementById('interactive-map').getBoundingClientRect();
    const gateRect = document.querySelector('.gate-area').getBoundingClientRect();
    
    car.style.left = (gateRect.left - mapRect.left + 15) + 'px';
    car.style.top = (gateRect.top - mapRect.top + 10) + 'px';
    car.classList.add('driving');

    // Remove any previous highlights
    document.querySelectorAll('.map-slot').forEach(el => {
        el.classList.remove('path-highlight', 'target-highlight');
    });

    let step = 0;

    // Recursive function to drive car node by node
    function driveStep() {
        if (step >= pathNodes.length) {
            // Reached target!
            setTimeout(() => {
                // Park the vehicle virtually
                let plate = randPlate();
                parkVehicle(plate, targetSlot.id, 'Car');
                
                // Update specific slot visually
                const slotEl = document.getElementById('map-node-' + targetSlot.id);
                slotEl.classList.remove('free', 'target-highlight');
                slotEl.classList.add('occupied');
                slotEl.innerHTML = '<span class="map-slot-icon">&#128663;</span>';
                
                // Keep target highlight briefly then reset
                car.classList.remove('driving');
                isAnimating = false;
                showMsg('Parked successfully at ' + targetSlot.id, false);
                
                // Clean up path highlight
                document.querySelectorAll('.path-highlight').forEach(el => el.classList.remove('path-highlight'));

            }, 500);
            return;
        }

        const nodeId = pathNodes[step];
        const slotEl = document.getElementById('map-node-' + nodeId);
        
        if (slotEl) {
            if (step === pathNodes.length - 1) {
                slotEl.classList.add('target-highlight');
            } else {
                slotEl.classList.add('path-highlight');
            }

            const slotRect = slotEl.getBoundingClientRect();
            // Offset logic for centering car emoji in Map Area
            const nX = (slotRect.left + slotRect.width/2 - mapRect.left - 16) + 'px';
            const nY = (slotRect.top + slotRect.height/2 - mapRect.top - 16) + 'px';
            
            car.style.left = nX;
            car.style.top = nY;
        }

        step++;
        setTimeout(driveStep, 500); // Wait 500ms before moving to next node!
    }

    // Start Driving 
    setTimeout(driveStep, 500); 
}

// Emulate a Random Departure
function onMapRemove() {
    if (isAnimating) return;
    
    let pk = getParked();
    let keys = Object.keys(pk);
    if (keys.length === 0) {
        showMsg("No cars to remove.", true);
        return;
    }

    // Pick random car
    let randomVid = keys[Math.floor(Math.random() * keys.length)];
    let exited = exitVehicle(randomVid);
    
    if (exited) {
        // Visually update the slot
        const slotEl = document.getElementById('map-node-' + exited.slot);
        if (slotEl) {
            slotEl.classList.remove('occupied');
            slotEl.classList.add('free');
            slotEl.innerHTML = '<span class="map-slot-icon">P</span>';
            slotEl.style.transform = "scale(1.2)";
            setTimeout(()=> { slotEl.style.transform = "scale(1)"; }, 300);
            
            showMsg("Freed slot " + exited.slot, false);
        }
    }
}

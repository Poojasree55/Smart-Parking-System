// app.js — UI logic
let lastResult = null;

document.addEventListener('DOMContentLoaded', function () {
  renderGrid();
  updateStats();
  renderParkedList();

  // IoT sensor — random vehicle every 8s
  setInterval(function () {
    var free = freeSlots();
    if (free.length > 8 && Math.random() < 0.25) {
      var pick = free[Math.floor(Math.random() * free.length)];
      pick.occ = true;
      renderGrid();
      updateStats();
      addLog('Sensor: vehicle at ' + pick.id, 'l-warn');
    }
  }, 8000);

  setInterval(renderParkedList, 30000);
});

function onFind() {
  var gate = parseInt(document.getElementById('inp-gate').value) || 0;
  var res  = findNearestSlot(gate);
  if (!res) { alert('No free slots available!'); return; }
  lastResult = res;

  document.getElementById('result-panel').style.display = 'block';
  document.getElementById('res-slot').textContent = res.slot.id;
  document.getElementById('res-zone').textContent = 'Zone ' + res.slot.zone + ' — Row ' + (res.slot.row + 1);
  document.getElementById('res-dist').textContent = res.dist;
  document.getElementById('res-heap').textContent = res.heapOps;
  document.getElementById('res-iter').textContent = res.iters;
  document.getElementById('res-ai'  ).textContent = res.ai;
  document.getElementById('res-path').textContent = 'Path: ' + res.pathIds;

  addLog('Dijkstra -> Slot ' + res.slot.id + ' | dist=' + res.dist + ' | heapOps=' + res.heapOps, 'l-ok');
  addLog('AI score: ' + res.ai + '% | path nodes: ' + res.pathLen, 'l-info');

  renderGrid();
  updateStats();
}

function onPark() {
  var vid = document.getElementById('inp-vehicle').value.trim().toUpperCase();
  if (!vid) { alert('Enter vehicle number'); return; }

  var parked = getParked();
  if (parked[vid]) { alert(vid + ' already parked at ' + parked[vid].slot); return; }

  if (!lastResult) { onFind(); if (!lastResult) return; }

  var type = document.getElementById('inp-type').value;
  parkVehicle(vid, lastResult.slot.id, type);

  addLog('PARKED: ' + vid + ' (' + type + ') -> Slot ' + lastResult.slot.id, 'l-ok');

  lastResult = null;
  clearPaths();
  document.getElementById('result-panel').style.display = 'none';
  document.getElementById('inp-vehicle').value = '';

  renderGrid();
  updateStats();
  renderParkedList();
}

function onReset() {
  clearPaths();
  lastResult = null;
  document.getElementById('result-panel').style.display = 'none';
  renderGrid();
}

function onExitOpen() {
  var parked = getParked();
  var keys   = Object.keys(parked);
  if (!keys.length) { alert('No vehicles parked'); return; }

  var sel = document.getElementById('exit-select');
  sel.innerHTML = '<option value="">-- Select Vehicle --</option>';
  keys.forEach(function (vid) {
    var o = document.createElement('option');
    o.value = vid;
    o.textContent = vid + '  —  Slot ' + parked[vid].slot + '  (' + parked[vid].type + ')';
    sel.appendChild(o);
  });

  document.getElementById('exit-receipt').style.display = 'none';
  document.getElementById('overlay').classList.add('show');
}

function onExitSelect() {
  var vid = document.getElementById('exit-select').value;
  if (!vid) { document.getElementById('exit-receipt').style.display = 'none'; return; }

  var parked = getParked();
  var info   = parked[vid];
  var now    = new Date();
  var mins   = Math.max(1, Math.round((now - new Date(info.entry)) / 60000));
  var fare   = Math.max(30, Math.round((mins / 60) * RATE));

  document.getElementById('rcp-slot' ).textContent = info.slot;
  document.getElementById('rcp-type' ).textContent = info.type;
  document.getElementById('rcp-entry').textContent = fmtTime(info.entry);
  document.getElementById('rcp-dur'  ).textContent = fmtDur(mins);
  document.getElementById('rcp-fare' ).textContent = '\u20B9' + fare;
  document.getElementById('exit-receipt').style.display = 'block';
}

function onExitConfirm() {
  var vid = document.getElementById('exit-select').value;
  if (!vid) { alert('Select a vehicle'); return; }

  var result = exitVehicle(vid);
  if (!result) return;

  onExitClose();
  clearPaths();

  addLog('EXIT: ' + vid + ' | Slot ' + result.slot + ' freed | \u20B9' + result.fare + ' | ' + fmtDur(result.mins), 'l-ok');

  renderGrid();
  updateStats();
  renderParkedList();
}

function onExitClose() {
  document.getElementById('overlay').classList.remove('show');
}

function renderGrid() {
  var wrap = document.getElementById('grid-wrap');
  wrap.innerHTML = '';

  for (var r = 0; r < ROWS; r++) {
    var block = document.createElement('div');
    block.className = 'zone-block';

    var lbl = document.createElement('div');
    lbl.className = 'zone-label';
    lbl.textContent = 'Zone ' + ZONES[r] + ' — Row ' + (r + 1) +
      (r === 0 ? '  (Closest to Entry Gate)' : '  (+' + (r * 1.5).toFixed(1) + ' units from gate)');
    block.appendChild(lbl);

    var row = document.createElement('div');
    row.className = 'slot-row';

    for (var c = 0; c < COLS; c++) {
      var s   = slotAt(r, c);
      var cls = s.isBest ? 's-best' : s.onPath ? 's-path' : s.res ? 's-res' : s.occ ? 's-occ' : 's-free';
      var ico = s.isBest ? '&#9733;' : s.onPath ? '&bull;' : s.res ? 'R' : s.occ ? '&#128663;' : 'P';
      var st  = s.isBest ? 'BEST' : s.onPath ? 'PATH' : s.res ? 'RESV' : s.occ ? 'OCC' : 'FREE';

      var el = document.createElement('div');
      el.className = 'slot ' + cls;
      el.innerHTML =
        '<span class="slot-icon">' + ico  + '</span>' +
        '<span class="slot-id">'   + s.id + '</span>' +
        '<span class="slot-st">'   + st   + '</span>';
      el.title = s.id + ': ' + (s.occ ? 'Occupied' + (s.vehicle ? ' — ' + s.vehicle : '') : s.res ? 'Reserved' : 'Free');
      row.appendChild(el);
    }

    block.appendChild(row);
    wrap.appendChild(block);
  }
}

function updateStats() {
  document.getElementById('stat-free').textContent = freeSlots().length;
  document.getElementById('stat-occ' ).textContent = occSlots().length;
  document.getElementById('stat-res' ).textContent = resSlots().length;
}

function renderParkedList() {
  var list   = document.getElementById('parked-list');
  var parked = getParked();
  var keys   = Object.keys(parked);

  document.getElementById('parked-count').textContent = keys.length;

  if (!keys.length) {
    list.innerHTML = '<p class="empty-msg">No vehicles parked</p>';
    return;
  }

  list.innerHTML = keys.map(function (vid) {
    var p    = parked[vid];
    var mins = Math.round((new Date() - new Date(p.entry)) / 60000);
    return '<div class="parked-item">' +
      '<div><div class="pi-vid">' + vid + '</div>' +
      '<div class="pi-sub">' + p.type + ' &middot; ' + fmtDur(mins) + ' ago</div></div>' +
      '<div class="pi-slot">' + p.slot + '</div>' +
      '</div>';
  }).join('');
}

function addLog(msg, cls) {
  var box = document.getElementById('sys-log');
  var t   = new Date().toTimeString().slice(0, 8);
  var el  = document.createElement('p');
  el.className   = cls || 'l-info';
  el.textContent = '[' + t + '] ' + msg;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  while (box.children.length > 60) box.removeChild(box.firstChild);
}

function logClear() {
  document.getElementById('sys-log').innerHTML = '';
}

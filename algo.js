// Build Graph from Grid
function buildGraph() {
    const N = ROWS * COLS;
    const adj = Array.from({ length: N }, () => []);

    const id = (r, c) => r * COLS + c;

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {

            // Right neighbor
            if (c + 1 < COLS) {
                adj[id(r, c)].push({ to: id(r, c + 1), w: 1.2 });
                adj[id(r, c + 1)].push({ to: id(r, c), w: 1.2 });
            }

            // Down neighbor
            if (r + 1 < ROWS) {
                adj[id(r, c)].push({ to: id(r + 1, c), w: 2.0 });
                adj[id(r + 1, c)].push({ to: id(r, c), w: 2.0 });
            }
        }
    }

    return adj;
}


// Min Heap (Priority Queue)
class MinHeap {
    constructor() {
        this.heap = [];
        this.ops = 0;
    }

    push(dist, node) {
        this.heap.push({ dist, node });
        this._up(this.heap.length - 1);
        this.ops++;
    }

    pop() {
        const top = this.heap[0];
        const last = this.heap.pop();

        if (this.heap.length) {
            this.heap[0] = last;
            this._dn(0);
        }

        this.ops++;
        return top;
    }

    empty() {
        return this.heap.length === 0;
    }

    _up(i) {
        while (i > 0) {
            const p = Math.floor((i - 1) / 2);
            if (this.heap[p].dist <= this.heap[i].dist) break;

            [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]];
            i = p;
        }
    }

    _dn(i) {
        const n = this.heap.length;

        while (true) {
            let smallest = i;
            let left = 2 * i + 1;
            let right = 2 * i + 2;

            if (left < n && this.heap[left].dist < this.heap[smallest].dist)
                smallest = left;

            if (right < n && this.heap[right].dist < this.heap[smallest].dist)
                smallest = right;

            if (smallest === i) break;

            [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
            i = smallest;
        }
    }
}


// Dijkstra Algorithm
function dijkstra(src) {
    const adj = buildGraph();
    const N = ROWS * COLS;

    const dist = new Array(N).fill(Infinity);
    const prev = new Array(N).fill(-1);
    const visited = new Set();

    const heap = new MinHeap();

    dist[src] = 0;
    heap.push(0, src);

    let iterations = 0;

    while (!heap.empty()) {
        const { dist: d, node: u } = heap.pop();

        if (visited.has(u)) continue;

        visited.add(u);
        iterations++;

        for (const { to: v, w } of adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                prev[v] = u;
                heap.push(dist[v], v);
            }
        }
    }

    return { dist, prev, heapOps: heap.ops, iters: iterations };
}


// Build Path from prev array
function buildPath(prev, target) {
    const path = [];
    let cur = target;

    while (cur !== -1) {
        path.unshift(cur);
        cur = prev[cur];
    }

    return path;
}


// AI Scoring Function
function aiScore(slot, distance) {
    const hour = new Date().getHours();

    const isPeak =
        (hour >= 8 && hour <= 10) ||
        (hour >= 17 && hour <= 20);

    const zoneScore = {
        A: 0.55,
        B: 0.72,
        C: 0.82,
        D: 0.90
    }[slot.zone] || 0.70;

    // Distance factor
    const distScore = 1 - Math.min(distance / 25, 1) * 0.4;

    // Neighbor congestion
    let occupied = 0, total = 0;

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;

            const nr = slot.row + dr;
            const nc = slot.col + dc;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                total++;
                if (slotAt(nr, nc).occ) occupied++;
            }
        }
    }

    const neighborPenalty = total ? (occupied / total) * 0.12 : 0;

    const score =
        zoneScore * 0.40 +
        distScore * 0.35 -
        (isPeak ? 0.18 : 0) -
        neighborPenalty;

    return Math.min(97, Math.max(38, Math.round(score * 100)));
}


// Find Best Slot
function findNearestSlot(gate) {
    const { dist, prev, heapOps, iters } = dijkstra(gate);

    let best = null;

    freeSlots().forEach(slot => {
        const index = slot.row * COLS + slot.col;

        if (dist[index] === Infinity) return;

        const ai = aiScore(slot, dist[index]);

        const score = dist[index] * 0.65 - ai * 0.04;

        if (!best || score < best.score) {
            best = {
                slot,
                index,
                dist: dist[index],
                ai,
                score,
                path: buildPath(prev, index)
            };
        }
    });

    if (!best) return null;

    // Mark path
    clearPaths();
    best.path.forEach(i => {
        slots[i].onPath = true;
    });

    slots[best.index].isBest = true;
    slots[best.index].onPath = false;

    return {
        slot: best.slot,
        distance: best.dist.toFixed(1),
        aiScore: best.ai,
        heapOps,
        iterations: iters,
        pathIds: best.path.map(i => slots[i].id).join(' → '),
        pathLength: best.path.length
    };
}
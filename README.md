# 🅿️ Smart Parking System

> An intelligent, browser-based smart parking management system that uses **Dijkstra's Algorithm**, **Min-Heap Priority Queue**, **Graph Theory**, and an **AI Scoring Engine** to allocate the optimal parking slot in real time.

---

## 📸 Features

- 🔍 **Shortest Path Finding** — Uses Dijkstra's Algorithm to find the nearest available slot from the selected entry gate
- 🧠 **AI Recommendation Engine** — Scores slots based on time of day, zone preference, and neighbor congestion
- 📊 **Live Parking Grid** — Visual 4×10 grid displaying real-time slot status (Free / Occupied / Reserved / Path / Best)
- 🗺️ **Interactive Map View** — Graph-based visual representation of parking layout and distances
- 🚗 **Vehicle Entry & Exit** — Full lifecycle management with fare calculation and receipts
- 📡 **Simulated IoT Sensors** — Random vehicle arrivals simulated every 8 seconds
- 📋 **System Log** — Live event log tracking all parking operations and algorithm stats

---

## 🧩 Algorithms & Data Structures

| Component | Description | Complexity |
|---|---|---|
| **Dijkstra's Algorithm** | Shortest weighted path from gate to every parking slot | O((V+E) log V) |
| **Min-Heap Priority Queue** | Always pops nearest unvisited node, powers Dijkstra efficiently | O(log n) extract |
| **Weighted Graph G(V,E)** | 40 slot-nodes, 66 aisle-edges (horizontal weight 1.2, vertical 2.0) | — |
| **AI Scoring Function** | Scores slots by time of day, zone, and neighbour occupancy (0–100%) | O(1) |

---

## 🗂️ Project Structure

```
smart-parking-system/
│
├── index.html      # Main parking dashboard UI
├── map.html        # Interactive graph/map view
├── style.css       # Styles for main dashboard
├── map.css         # Styles for map view
├── data.js         # Parking slot data, state management & utility functions
├── algo.js         # Core algorithms: Graph builder, Min-Heap, Dijkstra, AI Scorer
├── app.js          # UI logic: event handlers, grid renderer, log, stats
└── map.js          # Map/graph visualization logic
```

---

## 🚀 Getting Started

This is a **pure frontend project** — no build tools, no server, no dependencies required.

### Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/smart-parking-system.git
   cd smart-parking-system
   ```

2. **Open in browser**
   - Simply open `index.html` in any modern browser (Chrome, Firefox, Edge)
   - Or use VS Code Live Server for a better development experience

> ⚠️ No `npm install` or backend setup needed. Everything runs client-side.

---

## 🖥️ How to Use

### Parking a Vehicle
1. Enter a **Vehicle Number** (e.g., `TS-09-AB-1234`)
2. Select the **Vehicle Type** (Car, Motorcycle, SUV, Electric Vehicle, Truck)
3. Choose the **Entry Gate** (Gate 1 — Zone A or Gate 2 — Far Side)
4. Click **🔍 Find Slot** — Dijkstra runs and highlights the optimal path + best slot
5. Click **✓ Park** — Vehicle is registered in the selected slot

### Exiting a Vehicle
1. Click **↑ Vehicle Exit**
2. Select the parked vehicle from the dropdown
3. Review the **fare receipt** (calculated by duration × rate)
4. Click **Confirm Exit** — Slot is freed

### Interactive Map
- Click **Interactive Map** in the navbar to view the graph-based visualization of the parking layout

---

## 📐 Parking Layout

- **Total Slots:** 40 (4 Zones × 10 columns)
- **Zones:** A (closest to gate) → B → C → D (farthest)
- **Entry Gates:** Gate 1 (Zone A, node 0) | Gate 2 (Far Side, node 9)
- **Edge Weights:** Horizontal aisle = 1.2 units | Vertical aisle = 2.0 units

---

## 🤖 AI Scoring Logic

The AI score (0–100%) is computed as:

```
score = (zoneScore × 0.40) + (distanceScore × 0.35) − peakHourPenalty − neighborCongestionPenalty
```

| Factor | Weight |
|---|---|
| Zone preference (A=55%, B=72%, C=82%, D=90%) | 40% |
| Distance from gate | 35% |
| Peak hour penalty (8–10 AM, 5–8 PM) | −18% |
| Neighbor congestion penalty | up to −12% |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | Vanilla CSS |
| Logic | Vanilla JavaScript (ES6+) |
| Algorithms | Dijkstra, Min-Heap, Graph, AI Heuristics |
| Runtime | Browser (no backend) |

---

## 📄 License

This project is for educational/academic purposes.

---

## 👩‍💻 Author

**Pooja** — Smart Parking System | ADAA Project 2

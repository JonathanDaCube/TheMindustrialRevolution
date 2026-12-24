# The Mindustrial Revolution (Mindustry Mod)

Adds a **separate star system** orbiting a custom star (**Helios**) with **3 planets** and **3 moons**, all sharing an **extended Serpulo tech tree**, plus **Interplanetary Accelerator launch to Aurelia**:

- **Helios** *(star — root of its own solar system)*
  - **Aurelia** (temperate amber world) — *accelerator destination*
    - **Vespera** (icy slate-blue moon)
    - **Cinder** (volcanic rust moon)
  - **Thalassa** (deep oceanic world)
    - **Nereid** (glacial teal moon)
  - **Korvax** (arid crimson badlands planet)

## Interplanetary Accelerator Launch to Aurelia

The **Interplanetary Accelerator** (`interplanetary-accelerator`) is extended to allow launching from **Serpulo to Aurelia** once you research **Mindustrial Revolution** (located directly under the Interplanetary Accelerator in Serpulo's tech tree).

**Research Cost for "Mindustrial Revolution":**
- **10,000** Surge Alloy
- **10,000** Phase Fabric
- **25,000** Plastanium
- **25,000** Blast Compound
- **50,000** Thorium
- **50,000** Pyratite
- **100,000** Metaglass
- **250,000** Silicon
- **250,000** Titanium
- **250,000** Copper
- **250,000** Lead

Before **Mindustrial Revolution** is researched, Aurelia is omitted from the Interplanetary Accelerator's `launchCandidates`. Once researched, Aurelia is automatically unlocked and added alongside Serpulo so you can launch there from the Interplanetary Accelerator (or select it in the Planet Selector).

## Tech Tree Extension Example

All 6 playable bodies share `Planets.serpulo.techTree` and automatically receive every node in it (via `addPlanet`). As a working example, this mod includes:

- **Plasma Drill** (`content/blocks/drills/plasma-drill.hjson`) — an upgraded drill placed directly **above the Airblast Drill** (`research: blast-drill`).

To add more upgrades, drop `.hjson` files inside `content/blocks/`, `content/items/`, or `content/units/` with `research: <parent-id>`, or use the `addTechNode(parentContent, content, requirements)` helper in `scripts/main.js`.

## Installation

1. Copy `mindustrial-revolution-mod.zip` into your Mindustry `mods/` directory:
   - **Windows:** `%appdata%\Mindustry\mods\`
   - **macOS:** `~/Library/Application Support/Mindustry/mods/`
   - **Linux:** `~/.local/share/Mindustry/mods/`
   - **Android:** `/storage/emulated/0/Android/data/io.anuke.mindustry/files/mods/`
   - *(Or import it in-game via **Mods → Import Mod → Import File**.)*
2. Restart Mindustry and enable **The Mindustrial Revolution** in the **Mods** menu.
3. Open **Campaign → Tech Tree → Interplanetary Accelerator → Mindustrial Revolution**.

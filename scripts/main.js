// The Mindustrial Revolution - Mindustry Mod (v8 / build 160+)
// Custom star system revolving around Helios:
//   - Helios (custom star, root of its own solarSystem)
//       - Aurelia (2 moons: Vespera, Cinder)  <-- Interplanetary Accelerator target
//       - Thalassa (1 moon: Nereid)
//       - Korvax (0 moons)
//
// All 6 playable bodies share an extended Serpulo tech tree.
// Researching "Mindustrial Revolution" (under Interplanetary Accelerator)
// unlocks launching from Serpulo to Aurelia via the Interplanetary Accelerator.

const MOD_PREFIX = "mindustrial-revolution-";

// ---------------------------------------------------------------------------
// Custom Player Team for the Helios System: Cryo
// Uses free team slot 10 (0-6 are vanilla teams: derelict, sharded, crux,
// malis, green, blue, neoplastic).
// ---------------------------------------------------------------------------
const cryo = Team.get(10);
cryo.name = "cryo";
cryo.color.set(Color.valueOf("6ce5ff"));
cryo.setPalette(
    Color.valueOf("9ef2ff"),
    Color.valueOf("4fd1ff"),
    Color.valueOf("1f7ca8")
);
cryo.hasPalette = true;

function isHeliosBody(planet) {
    return planet != null && planet.solarSystem === helios;
}

function applyHeliosTeams(rules) {
    rules.defaultTeam = cryo;
    // On Helios worlds, Sharded behaves as a regular non-player team (like Blue/Green).
    const shardedRules = rules.teams.get(Team.sharded);
    shardedRules.protectCores = true;
    shardedRules.checkPlacement = true;
    shardedRules.infiniteResources = false;
    shardedRules.cheat = false;
}


// ---------------------------------------------------------------------------
// Custom Star: Helios (root of its own star system)
// ---------------------------------------------------------------------------
const helios = new Planet(MOD_PREFIX + "helios", null, 4.0);
helios.solarSystem = helios;
helios.accessible = false;
helios.visible = true;
helios.alwaysUnlocked = true;
helios.bloom = true;
helios.drawOrbit = false;
helios.updateLighting = false;
helios.hasAtmosphere = true;
helios.atmosphereColor = Color.valueOf("ffb347");
helios.atmosphereRadIn = 0.0;
helios.atmosphereRadOut = 0.35;
helios.lightColor = Color.valueOf("fff0d1");
helios.meshLoader = () => new SunMesh(
    helios,
    4,     // divisions
    5,     // octaves
    0.3,   // persistence
    1.7,   // scale
    1.2,   // power
    1.0,   // magnitude
    1.1,   // colorScale
    Color.valueOf("ff7b2e"),
    Color.valueOf("ffa345"),
    Color.valueOf("ffd166"),
    Color.valueOf("fff3c4")
);

// Helper: creates a planet or moon orbiting inside the Helios star system.
function makeBody(opts) {
    const body = new Planet(MOD_PREFIX + opts.id, opts.parent, opts.radius, opts.sectorSize);

    body.solarSystem = helios;
    body.accessible = opts.accessible !== undefined ? opts.accessible : true;
    body.alwaysUnlocked = opts.alwaysUnlocked !== undefined ? opts.alwaysUnlocked : true;
    body.visible = true;
    body.drawOrbit = true;

    body.orbitSpacing = opts.orbitSpacing !== undefined ? opts.orbitSpacing : 12;
    body.orbitTime = opts.orbitTime !== undefined ? opts.orbitTime : 12000;
    body.rotateTime = opts.rotateTime !== undefined ? opts.rotateTime : 24 * 60;
    body.orbitOffset = opts.orbitOffset !== undefined ? opts.orbitOffset : 0;

    // Campaign / gameplay defaults using Serpulo core and rules
    body.generator = new SerpuloPlanetGenerator();
    body.defaultCore = Blocks.coreShard;
    body.startSector = opts.startSector !== undefined ? opts.startSector : 1;
    body.allowLaunchToNumbered = true;
    body.allowWaves = true;
    body.allowSectorInvasion = true;
    body.allowLaunchLoadout = true;
    body.allowLegacyLaunchPads = true;
    body.clearSectorOnLose = false;
    body.updateLighting = true;
    body.enemyBuildSpeedMultiplier = 0.5;
    body.defaultEnv = Env.terrestrial;

    // Atmosphere styling
    body.hasAtmosphere = opts.hasAtmosphere !== undefined ? opts.hasAtmosphere : true;
    body.atmosphereColor = Color.valueOf(opts.atmosphereColor || "8fa8b8");
    body.atmosphereRadIn = opts.atmosphereRadIn !== undefined ? opts.atmosphereRadIn : 0.02;
    body.atmosphereRadOut = opts.atmosphereRadOut !== undefined ? opts.atmosphereRadOut : 0.28;
    body.landCloudColor = Color.valueOf(opts.cloudColor || "ffffff").cpy().a(0.35);

    body.ruleSetter = r => {
        applyHeliosTeams(r);
        r.waveTeam = Team.crux;
        r.placeRangeCheck = false;
        r.showSpawns = true;
        r.fog = false;
        r.onlyDepositCore = false;
        r.coreDestroyClear = true;
    };

    // Planet surface mesh
    body.meshLoader = () => new NoiseMesh(
        body,
        opts.seed,
        opts.divisions || 5,
        opts.radius,
        opts.octaves || 3,
        opts.persistence || 0.55,
        opts.scale || 1.2,
        opts.mag || 0.35,
        opts.threshold || 0.5,
        Color.valueOf(opts.color1),
        Color.valueOf(opts.color2)
    );

    // Optional cloud layer
    if (opts.hasClouds) {
        body.cloudMeshLoader = () => new MultiMesh(
            new HexSkyMesh(body, opts.seed + 11, 0.15, 0.13, 5, Color.valueOf(opts.cloudColor || "ffffff").a(0.6), 2, 0.42, 1.0, 0.43),
            new HexSkyMesh(body, opts.seed + 23, 0.55, 0.16, 5, Color.valueOf(opts.cloudColor || "e8f0f5").a(0.45), 2, 0.42, 1.15, 0.45)
        );
    }

    return body;
}

// ---------------------------------------------------------------------------
// Inner Shared Orbit around Helios: Thalassa (lush green) & Korvax (red/orange)
// Both share orbitRadius 12 and orbitTime 18000 at opposite offsets (0° / 180°).
// ---------------------------------------------------------------------------
const thalassa = makeBody({
    id: "thalassa",
    parent: helios,
    radius: 1.05,
    sectorSize: 3,
    seed: 404,
    orbitSpacing: 12,
    orbitTime: 18000,
    orbitOffset: 0,
    color1: "2e6b34",
    color2: "78b852",
    atmosphereColor: "6bd484",
    cloudColor: "eefae8",
    hasClouds: true,
    hasAtmosphere: true,
    mag: 0.35,
    startSector: 12
});
thalassa.orbitRadius = 12;

// Moon of Thalassa: Nereid (grey/whiteish)
const nereid = makeBody({
    id: "nereid",
    parent: thalassa,
    radius: 0.4,
    sectorSize: 2,
    seed: 505,
    orbitSpacing: 3.8,
    orbitTime: 3000,
    orbitOffset: 120,
    color1: "737880",
    color2: "e3e7ed",
    atmosphereColor: "cfd6de",
    hasClouds: false,
    hasAtmosphere: true,
    atmosphereRadOut: 0.14,
    mag: 0.2,
    startSector: 3
});
nereid.orbitRadius = 3.2;

// Shares the exact same orbital circle as Thalassa (drawOrbit false to avoid double ring)
const korvax = makeBody({
    id: "korvax",
    parent: helios,
    radius: 0.95,
    sectorSize: 3,
    seed: 606,
    orbitSpacing: 12,
    orbitTime: 18000,
    orbitOffset: 180,
    color1: "8f291c",
    color2: "e8742a",
    atmosphereColor: "f08c46",
    cloudColor: "ffdfbf",
    hasClouds: true,
    hasAtmosphere: true,
    mag: 0.4,
    startSector: 9
});
korvax.orbitRadius = 12;
korvax.drawOrbit = false;

// ---------------------------------------------------------------------------
// Outer Orbit (farthest from Helios): Aurelia (cold cyan)
// Moons: Cinder (closer, grey/whiteish) and Vespera (farther out, grey/whiteish).
// Visible in campaign Planet Selector; launching is gated by "Mindustrial Revolution".
// ---------------------------------------------------------------------------
const aurelia = makeBody({
    id: "aurelia",
    parent: helios,
    radius: 1.0,
    sectorSize: 3,
    seed: 101,
    orbitSpacing: 16,
    orbitTime: 30000,
    orbitOffset: 45,
    color1: "1b5f7a",
    color2: "6be4ff",
    atmosphereColor: "52d6ff",
    cloudColor: "dff9ff",
    hasClouds: true,
    hasAtmosphere: true,
    mag: 0.38,
    startSector: 15,
    alwaysUnlocked: true,
    accessible: true
});
aurelia.orbitRadius = 26;
aurelia.allowLaunchLoadout = true;

// Moon 1A (closer to Aurelia): Cinder (grey/whiteish)
const cinder = makeBody({
    id: "cinder",
    parent: aurelia,
    radius: 0.34,
    sectorSize: 2,
    seed: 303,
    orbitSpacing: 3.5,
    orbitTime: 2600,
    orbitOffset: 190,
    color1: "666b73",
    color2: "cfd4db",
    atmosphereColor: "b8bec7",
    hasClouds: false,
    hasAtmosphere: false,
    mag: 0.2,
    startSector: 7
});
cinder.orbitRadius = 2.8;

// Moon 1B (farther out from Aurelia than Cinder): Vespera (grey/whiteish)
const vespera = makeBody({
    id: "vespera",
    parent: aurelia,
    radius: 0.42,
    sectorSize: 2,
    seed: 202,
    orbitSpacing: 5.5,
    orbitTime: 4400,
    orbitOffset: 10,
    color1: "7d828a",
    color2: "edf0f5",
    atmosphereColor: "d8dde3",
    hasClouds: false,
    hasAtmosphere: true,
    atmosphereRadOut: 0.16,
    mag: 0.22,
    startSector: 4
});
vespera.orbitRadius = 5.2;

function applyCustomHeliosOrbits() {
    thalassa.orbitRadius = 12;
    korvax.orbitRadius = 12;
    aurelia.orbitRadius = 26;
    nereid.orbitRadius = 3.2;
    cinder.orbitRadius = 2.8;
    vespera.orbitRadius = 5.2;
}

// ---------------------------------------------------------------------------
// Shared Extended Serpulo Tech Tree + "Mindustrial Revolution" Launch Research
// ---------------------------------------------------------------------------
const sharedTechBodies = [aurelia, vespera, cinder, thalassa, nereid, korvax];

// Researchable unlock content node representing "Mindustrial Revolution"
// (hidden from build menu; exists purely as the TechTree research gate).
const mindustrialRevolution = new Block(MOD_PREFIX + "mindustrial-revolution");
mindustrialRevolution.buildVisibility = BuildVisibility.hidden;
mindustrialRevolution.localizedName = "Mindustrial Revolution";
mindustrialRevolution.description = "Unlocks Interplanetary Accelerator launches from Serpulo to Aurelia in the Helios star system.";
mindustrialRevolution.alwaysUnlocked = false;
mindustrialRevolution.inEditor = false;

// Exact launch-unlock research requirements requested:
// 10k surge & phase, 25k plastanium & blast compound, 50k thorium & pyratite,
// 100k metaglass, and 250k silicon, titanium, copper, and lead.
function getMindustrialRevolutionRequirements() {
    return ItemStack.with(
        Items.surgeAlloy, 10000,
        Items.phaseFabric, 10000,
        Items.plastanium, 25000,
        Items.blastCompound, 25000,
        Items.thorium, 50000,
        Items.pyratite, 50000,
        Items.metaglass, 100000,
        Items.silicon, 250000,
        Items.titanium, 250000,
        Items.copper, 250000,
        Items.lead, 250000
    );
}

// Helper: attach any JS-defined content as a child of an existing Serpulo TechNode.
function addTechNode(parentContent, childContent, requirements) {
    const parentNode = TechTree.all.find(n => n.content === parentContent);
    if (!parentNode || !childContent) return null;
    return new TechTree.TechNode(parentNode, childContent, requirements || childContent.researchRequirements());
}

// Synchronizes Interplanetary Accelerator & Serpulo launch candidates based on
// whether "Mindustrial Revolution" has been researched.
function syncAcceleratorLaunchCandidates() {
    const unlocked = mindustrialRevolution.unlocked();
    const accel = Blocks.interplanetaryAccelerator;

    // Update Serpulo's launchCandidates list
    if (Planets.serpulo.launchCandidates == null) {
        Planets.serpulo.launchCandidates = new Seq();
    }
    if (unlocked) {
        if (!Planets.serpulo.launchCandidates.contains(aurelia)) {
            Planets.serpulo.launchCandidates.add(aurelia);
        }
    } else {
        Planets.serpulo.launchCandidates.remove(aurelia);
    }

    // Update Interplanetary Accelerator's explicit launchCandidates override
    if (accel) {
        if (accel.launchCandidates == null) {
            accel.launchCandidates = new Seq();
        }
        if (!accel.launchCandidates.contains(Planets.serpulo)) {
            accel.launchCandidates.add(Planets.serpulo);
        }
        if (unlocked) {
            if (!accel.launchCandidates.contains(aurelia)) {
                accel.launchCandidates.add(aurelia);
            }
        } else {
            accel.launchCandidates.remove(aurelia);
        }
    }

    // Unlock Aurelia itself once the research is completed
    if (unlocked && !aurelia.unlocked()) {
        aurelia.unlock();
    }
}

const MOD_ID = "mindustrial-revolution";
let mindustrialRevNode = null;

function isVanillaContent(content) {
    return content != null && content.minfo != null && content.minfo.mod === null;
}

function isOurModContent(content) {
    return content != null && content.minfo != null &&
        content.minfo.mod != null && content.minfo.mod.name === MOD_ID;
}

function applyHeliosVisibilityFilters(bodies) {
    const serpuloTree = Planets.serpulo.techTree;
    if (!serpuloTree) return;

    // Walk every node in Serpulo's tech tree:
    //  - Show vanilla content + our own mod's content on Helios
    //  - Hide third-party modded Serpulo content from Helios
    //  - Hide the "Mindustrial Revolution" node on Helios (Serpulo-only)
    serpuloTree.each(node => {
        const content = node.content;
        if (!content || !content.shownPlanets) return;

        if (content === mindustrialRevolution) {
            bodies.forEach(body => content.shownPlanets.remove(body));
            content.shownPlanets.add(Planets.serpulo);
            return;
        }

        if (isVanillaContent(content) || isOurModContent(content)) {
            bodies.forEach(body => content.shownPlanets.add(body));
            if (isOurModContent(content)) {
                content.shownPlanets.add(Planets.serpulo);
            }
        } else {
            // Third-party mod content added to Serpulo: hide from Helios
            bodies.forEach(body => content.shownPlanets.remove(body));
        }
    });

    // Also scrub any third-party mod items/blocks/units outside the tree
    Vars.content.getContentMap().forEach(seq => {
        if (!seq) return;
        seq.each(c => {
            if (!(c instanceof UnlockableContent) || !c.shownPlanets) return;
            if (c === mindustrialRevolution) {
                bodies.forEach(body => c.shownPlanets.remove(body));
                return;
            }
            if (!isVanillaContent(c) && !isOurModContent(c) && c !== Items.tungsten) {
                bodies.forEach(body => c.shownPlanets.remove(body));
            }
        });
    });
}

function attachVanillaLeafObjectives(revNode) {
    const serpuloTree = Planets.serpulo.techTree;
    if (!serpuloTree || !revNode) return;

    serpuloTree.each(node => {
        const c = node.content;
        if (!isVanillaContent(c) || c === mindustrialRevolution) return;

        // A node is an end-of-tree vanilla leaf if it has no vanilla children
        let hasVanillaChild = false;
        if (node.children) {
            for (let i = 0; i < node.children.size; i++) {
                const child = node.children.get(i);
                if (child && isVanillaContent(child.content)) {
                    hasVanillaChild = true;
                    break;
                }
            }
        }

        if (!hasVanillaChild) {
            const alreadyAdded = revNode.objectives.contains(
                obj => obj instanceof Objectives.Research && obj.content === c
            );
            if (!alreadyAdded) {
                revNode.objectives.add(new Objectives.Research(c));
            }
        }
    });
}

function attachSharedSerpuloTree(bodies) {
    const serpuloTree = Planets.serpulo.techTree;
    if (!serpuloTree) return;

    // Build Hexa bullet types & register Hexa turret under Spectre
    buildHexaBulletTypes();
    const hexaAlum = Vars.content.item(MOD_PREFIX + "aluminum");
    if (hexaAlum) {
        hexaTurret.requirements = ItemStack.with(
            Items.copper, 400,
            Items.titanium, 300,
            Items.silicon, 250,
            hexaAlum, 200
        );
    }
    addTechNode(Blocks.spectre, hexaTurret);

    // Register Blast turret under Lancer (30x build cost) + require Air gas
    const blastAir = Vars.content.liquid(MOD_PREFIX + "air");
    if (blastAir) {
        blastTurret.consumeLiquid(blastAir, 0.25);
    }
    const blastAlum = Vars.content.item(MOD_PREFIX + "aluminum");
    const blastBrass = Vars.content.item(MOD_PREFIX + "brass");
    const blastBronze = Vars.content.item(MOD_PREFIX + "bronze");
    if (blastAlum && blastBrass && blastBronze) {
        blastTurret.requirements = ItemStack.with(
            Items.copper, 300,
            Items.lead, 220,
            Items.titanium, 180,
            Items.silicon, 180,
            blastAlum, 140,
            blastBrass, 100,
            blastBronze, 100
        );
        addTechNode(
            Blocks.lancer,
            blastTurret,
            ItemStack.with(
                Items.copper, 9000,
                Items.lead, 6600,
                Items.titanium, 5400,
                Items.silicon, 5400,
                blastAlum, 4200,
                blastBrass, 3000,
                blastBronze, 3000
            )
        );
    } else {
        addTechNode(
            Blocks.lancer,
            blastTurret,
            ItemStack.with(
                Items.copper, 9000,
                Items.lead, 6600,
                Items.titanium, 5400,
                Items.silicon, 5400
            )
        );
    }

    // Register Magnetic & Attractor build costs + 50x research costs behind Force Projector
    const maAlum = Vars.content.item(MOD_PREFIX + "aluminum");
    if (maAlum) {
        magneticBlock.requirements = ItemStack.with(
            Items.copper, 1000,
            Items.titanium, 250,
            maAlum, 250,
            Items.thorium, 100,
            Items.plastanium, 100
        );
        attractorBlock.requirements = ItemStack.with(
            Items.copper, 2000,
            Items.titanium, 500,
            maAlum, 500,
            Items.thorium, 200,
            Items.plastanium, 200,
            Items.surgeAlloy, 100,
            Items.metaglass, 500
        );

        addTechNode(
            Blocks.forceProjector,
            magneticBlock,
            ItemStack.with(
                Items.copper, 50000,
                Items.titanium, 12500,
                maAlum, 12500,
                Items.thorium, 5000,
                Items.plastanium, 5000
            )
        );
        addTechNode(
            magneticBlock,
            attractorBlock,
            ItemStack.with(
                Items.copper, 100000,
                Items.titanium, 25000,
                maAlum, 25000,
                Items.thorium, 10000,
                Items.plastanium, 10000,
                Items.surgeAlloy, 5000,
                Items.metaglass, 25000
            )
        );
    }

    // Register Payload Launch Pad & Payload Landing Pad behind Landing Pad
    const landingPadParent = Blocks.landingPad || Blocks.launchPad;
    const payAlum = Vars.content.item(MOD_PREFIX + "aluminum");
    const payReqs = payAlum
        ? ItemStack.with(Items.titanium, 150, payAlum, 120, Items.silicon, 120, Items.metaglass, 80, Items.plastanium, 60)
        : ItemStack.with(Items.titanium, 150, Items.silicon, 120, Items.metaglass, 80, Items.plastanium, 60);
    payloadLaunchPad.requirements = payReqs;
    payloadLandingPad.requirements = payReqs;

    addTechNode(landingPadParent, payloadLaunchPad);
    addTechNode(payloadLaunchPad, payloadLandingPad);

    // Register Spiked Wall behind Large Thorium Wall (24 thorium + 10 bronze + 10 titanium)
    const swBronze = Vars.content.item(MOD_PREFIX + "bronze");
    if (swBronze) {
        spikedWall.requirements = ItemStack.with(
            Items.thorium, 24,
            swBronze, 10,
            Items.titanium, 10
        );
    }
    addTechNode(Blocks.thoriumWallLarge, spikedWall);

    // Initialize merged Ultraheated content (Plasma Chamber, Plasma Drill, Plasma Boiler)
    initUltraheatedContent();

    // Add Fluid Unloader under the vanilla Unloader in the shared tech tree
    addTechNode(Blocks.unloader, fluidUnloader);

    // Apply exact build costs (including modded aluminum) once items are loaded
    const aluminumItem = Vars.content.item(MOD_PREFIX + "aluminum");
    if (aluminumItem) {
        logisticsPlatform.requirements = ItemStack.with(
            Items.silicon, 100,
            Items.plastanium, 100,
            Items.titanium, 500,
            aluminumItem, 500
        );
        aeronauticalBeacon.requirements = ItemStack.with(
            Items.silicon, 50,
            Items.plastanium, 50,
            Items.titanium, 250,
            aluminumItem, 250
        );
        const brassItem = Vars.content.item(MOD_PREFIX + "brass");
        const bronzeItem = Vars.content.item(MOD_PREFIX + "bronze");

        unloadingTunnel.requirements = ItemStack.with(
            Items.silicon, 300,
            Items.plastanium, 300,
            Items.titanium, 1500,
            aluminumItem, 1500,
            Items.metaglass, 100,
            brassItem, 200
        );

        // Research chain: Mass Driver -> Logistics Platform -> Aeronautical Beacon / Unloading Tunnel
        addTechNode(
            Blocks.massDriver,
            logisticsPlatform,
            ItemStack.with(
                Items.titanium, 25000,
                aluminumItem, 25000,
                Items.silicon, 25000,
                Items.plastanium, 5000
            )
        );
        addTechNode(
            logisticsPlatform,
            aeronauticalBeacon,
            ItemStack.with(
                Items.titanium, 5000,
                aluminumItem, 5000,
                Items.silicon, 5000
            )
        );
        if (brassItem && bronzeItem) {
            addTechNode(
                logisticsPlatform,
                unloadingTunnel,
                ItemStack.with(
                    Items.titanium, 75000,
                    aluminumItem, 75000,
                    Items.silicon, 75000,
                    Items.plastanium, 15000,
                    bronzeItem, 15000,
                    brassItem, 15000,
                    Items.metaglass, 25000
                )
            );
        }
    }

    // Add Aero build plan to the Air Factory (30 silicon, 20 titanium, 20 lead, 20s)
    const aeroUnit = Vars.content.unit(MOD_PREFIX + "aero");
    if (aeroUnit && Blocks.airFactory && Blocks.airFactory.plans) {
        const alreadyIn = Blocks.airFactory.plans.contains(p => p.unit === aeroUnit);
        if (!alreadyIn) {
            Blocks.airFactory.plans.add(
                new UnitFactory.UnitPlan(
                    aeroUnit,
                    20 * 60,
                    ItemStack.with(
                        Items.silicon, 30,
                        Items.titanium, 20,
                        Items.lead, 20
                    )
                )
            );
        }
    }

    // Add "Mindustrial Revolution" under Interplanetary Accelerator (Serpulo only)
    const revNode = addTechNode(
        Blocks.interplanetaryAccelerator,
        mindustrialRevolution,
        getMindustrialRevolutionRequirements()
    );
    if (revNode) {
        revNode.planet = Planets.serpulo;
        mindustrialRevNode = revNode;
        attachVanillaLeafObjectives(revNode);
    }

    // Assign every Helios body to the same extended Serpulo tech tree
    bodies.forEach(body => {
        body.techTree = serpuloTree;
    });

    applyHeliosVisibilityFilters(bodies);
}


// ---------------------------------------------------------------------------
// Cascading vaultRange Storage Expansion System
//
// Every block that can store items (block.hasItems) has a vaultRange value:
//   - Most blocks (factories, turrets, conveyors, etc.): 0 (cannot expand)
//   - Core: Shard / Foundation / Nucleus (and other vanilla cores): 1
//   - Core: Hydrogen (6x6): 2
//
// Propagation rule:
//   A vault or container touching a block with vaultRange > 0 inherits
//   (highest touching vaultRange) - 1, and links to that core's storage.
//   Example: Core: Hydrogen (2) -> adjacent Vault (1) -> outer Vault (0, linked!)
// ---------------------------------------------------------------------------
const vaultRangeByBlock = {};
const activeVaultRangeByPos = {};
let vaultNetworkDirty = true;

function getBaseVaultRange(block) {
    if (!block) return 0;
    if (vaultRangeByBlock[block.name] !== undefined) {
        return vaultRangeByBlock[block.name];
    }
    if (block.name === MOD_PREFIX + "core-hydrogen") return 2;
    if (block === Blocks.coreShard || block === Blocks.coreFoundation || block === Blocks.coreNucleus) return 1;
    if (block instanceof CoreBlock) return 1;
    return 0;
}

function setBaseVaultRange(block, range) {
    if (!block) return;
    vaultRangeByBlock[block.name] = Math.max(0, Math.floor(range));
}

function initVaultRanges() {
    Vars.content.blocks().each(block => {
        if (block.hasItems) {
            const range = getBaseVaultRange(block);
            vaultRangeByBlock[block.name] = range;
            // Best-effort attach property directly to the JS wrapper
            try {
                block.vaultRange = range;
            } catch (ignored) {}
        }
    });
}

function isExpandableStorageBlock(block) {
    return block instanceof StorageBlock && !(block instanceof CoreBlock);
}

// Liquid Containers & Liquid Tanks (and modded high-capacity LiquidRouters)
// expand a core's liquid storage network. Plain conduits/junctions do not.
function isExpandableLiquidTank(block) {
    if (!block) return false;
    if (block === Blocks.liquidContainer || block === Blocks.liquidTank) return true;
    return block instanceof LiquidRouter && block.liquidCapacity >= 100 && !(block instanceof Conduit);
}

function isAnyVaultRangeBlock(block) {
    return isExpandableStorageBlock(block) || isExpandableLiquidTank(block);
}

// Per-core linked liquid tank tracking (starts at 0 capacity when no tanks are linked)
const linkedCoreByPos = {};
const linkedTanksByCorePos = {};
const linkedBlocksByCorePos = {};
const coreLiquidCapacityByPos = {};

// Inserts fluid into a core's linked tank network:
//   1. Prefer any non-full linked tank that already contains this liquid.
//   2. Otherwise, use any empty linked tank.
//   3. Any leftover fluid that cannot fit is deleted (voided).
function insertFluidToCoreNetwork(core, liquid, amount) {
    if (!core || !liquid || amount <= 0) return;
    const tanks = linkedTanksByCorePos[core.pos()] || [];
    let remaining = amount;

    // Pass 1: tanks that already contain this liquid and have room
    for (let i = 0; i < tanks.length && remaining > 0.001; i++) {
        const tank = tanks[i];
        if (!tank || !tank.added || !tank.liquids) continue;
        const cur = tank.liquids.get(liquid);
        const cap = tank.block.liquidCapacity;
        if (cur > 0.001 && cur < cap - 0.001) {
            const added = Math.min(remaining, cap - cur);
            tank.liquids.add(liquid, added);
            remaining -= added;
        }
    }

    // Pass 2: empty tanks
    for (let i = 0; i < tanks.length && remaining > 0.001; i++) {
        const tank = tanks[i];
        if (!tank || !tank.added || !tank.liquids) continue;
        if (tank.liquids.currentAmount() <= 0.001) {
            const added = Math.min(remaining, tank.block.liquidCapacity);
            tank.liquids.add(liquid, added);
            remaining -= added;
        }
    }

    // Pass 3: anything left over is deleted
    // (intentionally dropped)
}

// Pulls up to `maxAmount` of `liquid` from a core's linked tank pool.
function extractFluidFromCoreNetwork(core, liquid, maxAmount) {
    if (!core || !liquid || maxAmount <= 0) return 0;
    const tanks = linkedTanksByCorePos[core.pos()] || [];
    let extracted = 0;

    for (let i = 0; i < tanks.length && extracted < maxAmount - 0.001; i++) {
        const tank = tanks[i];
        if (!tank || !tank.added || !tank.liquids) continue;
        const avail = tank.liquids.get(liquid);
        if (avail > 0.001) {
            const take = Math.min(maxAmount - extracted, avail);
            tank.liquids.remove(liquid, take);
            extracted += take;
        }
    }
    return extracted;
}

function getCoreLiquidCapacity(core) {
    if (!core) return 0;
    return coreLiquidCapacityByPos[core.pos()] || 0;
}

function getCoreLiquidAmount(core, liquid) {
    if (!core || !liquid) return 0;
    const tanks = linkedTanksByCorePos[core.pos()] || [];
    let total = 0;
    for (let i = 0; i < tanks.length; i++) {
        const tank = tanks[i];
        if (tank && tank.added && tank.liquids) {
            total += tank.liquids.get(liquid);
        }
    }
    return total;
}

// ---------------------------------------------------------------------------
// Custom Block: Fluid Unloader
// Pulls a player-selected fluid from adjacent cores or linked liquid tanks
// and outputs it into adjacent conduits/liquids blocks.
// ---------------------------------------------------------------------------
const fluidUnloader = extend(LiquidBlock, "fluid-unloader", {
    size: 1,
    health: 70,
    hasLiquids: true,
    liquidCapacity: 40,
    configurable: true,
    outputsLiquid: true,
    update: true,
    solid: true,
    saveConfig: true,
    category: Category.liquid,
    requirements: ItemStack.with(
        Items.metaglass, 25,
        Items.titanium, 25,
        Items.silicon, 30
    ),
    setStats() {
        this.super$setStats();
    }
});

fluidUnloader.buildType = () => extend(LiquidBlock.LiquidBuild, fluidUnloader, {
    sortLiquid: null,

    config() {
        return this.sortLiquid;
    },

    buildConfiguration(table) {
        ItemSelection.buildTable(
            fluidUnloader,
            table,
            Vars.content.liquids(),
            () => this.sortLiquid,
            liq => this.configure(liq),
            true
        );
    },

    configured(player, value) {
        if (value === null || value instanceof Liquid) {
            this.sortLiquid = value;
        }
    },

    updateTile() {
        const liq = this.sortLiquid;
        if (!liq) return;

        const space = fluidUnloader.liquidCapacity - this.liquids.get(liq);
        if (space > 0.01 && this.proximity) {
            let needed = Math.min(space, 2.0 * this.edelta());
            for (let i = 0; i < this.proximity.size && needed > 0.01; i++) {
                const other = this.proximity.get(i);
                if (!other || other.team !== this.team) continue;

                const core = linkedCoreByPos[other.pos()];
                if (core) {
                    const taken = extractFluidFromCoreNetwork(core, liq, needed);
                    if (taken > 0) {
                        this.liquids.add(liq, taken);
                        needed -= taken;
                    }
                } else if (other.block.hasLiquids && other.liquids && other.block !== fluidUnloader) {
                    const avail = other.liquids.get(liq);
                    if (avail > 0.01) {
                        const take = Math.min(needed, avail);
                        other.liquids.remove(liq, take);
                        this.liquids.add(liq, take);
                        needed -= take;
                    }
                }
            }
        }

        if (this.liquids.get(liq) > 0.01) {
            this.dumpLiquid(liq);
        }
    },

    acceptLiquid(source, liquid) {
        return false;
    },

    write(write) {
        this.super$write(write);
        write.s(this.sortLiquid ? this.sortLiquid.id : -1);
    },

    read(read, revision) {
        this.super$read(read, revision);
        const id = read.s();
        this.sortLiquid = id >= 0 ? Vars.content.liquid(id) : null;
    }
});

// Routes fluid from adjacent conduits/liquid blocks into any block linked to a core.
function routeIncomingFluidsToCoreNetworks() {
    if (!Vars.state.isGame()) return;

    for (const cPos in linkedBlocksByCorePos) {
        const blocks = linkedBlocksByCorePos[cPos];
        if (!blocks || blocks.length === 0) continue;

        const core = linkedCoreByPos[cPos];
        if (!core || !core.added) continue;

        for (let i = 0; i < blocks.length; i++) {
            const linked = blocks[i];
            if (!linked || !linked.added || !linked.proximity) continue;

            for (let j = 0; j < linked.proximity.size; j++) {
                const neighbor = linked.proximity.get(j);
                if (!neighbor || neighbor.team !== core.team) continue;
                if (neighbor.block === fluidUnloader) continue;
                if (isExpandableLiquidTank(neighbor.block)) continue;
                if (!neighbor.block.hasLiquids || !neighbor.liquids) continue;

                // Only pull from pipe/router/bridge-type liquid transporters
                if (!(neighbor.block instanceof Conduit) &&
                    !(neighbor.block instanceof LiquidRouter) &&
                    !(neighbor.block instanceof LiquidBridge)) {
                    continue;
                }

                const cur = neighbor.liquids.current();
                const amt = cur ? neighbor.liquids.get(cur) : 0;
                if (cur && amt > 0.01) {
                    const take = Math.min(amt, 2.0);
                    neighbor.liquids.remove(cur, take);
                    insertFluidToCoreNetwork(core, cur, take);
                }
            }
        }
    }
}

function recomputeVaultNetworks() {
    if (!Vars.state.isGame()) return;

    // Clear cached effective ranges
    for (const key in activeVaultRangeByPos) {
        delete activeVaultRangeByPos[key];
    }
    for (const key in linkedCoreByPos) {
        delete linkedCoreByPos[key];
    }
    for (const key in linkedTanksByCorePos) {
        delete linkedTanksByCorePos[key];
    }
    for (const key in linkedBlocksByCorePos) {
        delete linkedBlocksByCorePos[key];
    }
    for (const key in coreLiquidCapacityByPos) {
        delete coreLiquidCapacityByPos[key];
    }

    const processedTeams = {};
    Groups.build.each(b => {
        const tid = b.team.id;
        if (processedTeams[tid]) return;
        processedTeams[tid] = true;
        recomputeTeamVaultNetwork(b.team);
    });
}

function recomputeTeamVaultNetwork(team) {
    const cores = team.cores();
    const queue = [];
    const bestRange = {};
    const ownerCore = {};
    const linkedByCore = {};

    // Seed BFS with every core belonging to this team
    cores.each(core => {
        const pos = core.pos();
        const r = getBaseVaultRange(core.block);
        bestRange[pos] = r;
        activeVaultRangeByPos[pos] = r;
        ownerCore[pos] = core;
        linkedCoreByPos[pos] = core;
        linkedTanksByCorePos[pos] = [];
        linkedBlocksByCorePos[pos] = [core];
        coreLiquidCapacityByPos[pos] = 0;
        linkedByCore[pos] = 0;
        if (r > 0) {
            queue.push(core);
        }
    });

    // Also seed non-core hubs with vaultRange > 0 (e.g. Logistics Platform, vaultRange 1)
    // so touching vaults/containers expand their storage too!
    const allTeamBuilds = team.data().buildings;
    if (allTeamBuilds) {
        allTeamBuilds.each(b => {
            if (!b || !b.added || b.block instanceof CoreBlock) return;
            const r = getBaseVaultRange(b.block);
            if (r > 0 && isExpandableStorageBlock(b.block)) {
                const pos = b.pos();
                if (bestRange[pos] === undefined || r > bestRange[pos]) {
                    bestRange[pos] = r;
                    activeVaultRangeByPos[pos] = r;
                    ownerCore[pos] = b;
                    linkedByCore[pos] = 0;
                    queue.push(b);
                }
            }
        });
    }

    // Propagate vaultRange to touching StorageBlocks (highest neighbor - 1)
    let head = 0;
    while (head < queue.length) {
        const curr = queue[head++];
        const currPos = curr.pos();
        const currRange = bestRange[currPos];
        if (currRange <= 0) continue;

        const nextRange = currRange - 1;
        const currCore = ownerCore[currPos];
        const prox = curr.proximity;
        if (!prox) continue;

        for (let i = 0; i < prox.size; i++) {
            const neighbor = prox.get(i);
            if (!neighbor || neighbor.team !== team) continue;
            if (!isAnyVaultRangeBlock(neighbor.block)) continue;

            const nPos = neighbor.pos();
            if (bestRange[nPos] === undefined || nextRange > bestRange[nPos]) {
                bestRange[nPos] = nextRange;
                activeVaultRangeByPos[nPos] = nextRange;
                ownerCore[nPos] = currCore;
                if (nextRange > 0) {
                    queue.push(neighbor);
                }
            }
        }
    }

    // Apply linkedCore links and sum extra storage capacity for every core
    const teamBuilds = team.data().buildings;
    if (teamBuilds) {
        teamBuilds.each(b => {
            const isItemStorage = isExpandableStorageBlock(b.block);
            const isLiquidTank = isExpandableLiquidTank(b.block);
            if (!isItemStorage && !isLiquidTank) return;

            const pos = b.pos();
            const targetCore = ownerCore[pos] || null;

            if (isItemStorage) {
                if (b.linkedCore !== targetCore) {
                    b.linkedCore = targetCore;
                }
                if (targetCore) {
                    const cPos = targetCore.pos();
                    linkedByCore[cPos] = (linkedByCore[cPos] || 0) + b.block.itemCapacity;
                }
            }

            if (targetCore) {
                const cPos = targetCore.pos();
                linkedCoreByPos[pos] = targetCore;
                if (!linkedBlocksByCorePos[cPos]) linkedBlocksByCorePos[cPos] = [targetCore];
                linkedBlocksByCorePos[cPos].push(b);

                if (isLiquidTank) {
                    if (!linkedTanksByCorePos[cPos]) linkedTanksByCorePos[cPos] = [];
                    linkedTanksByCorePos[cPos].push(b);
                    coreLiquidCapacityByPos[cPos] = (coreLiquidCapacityByPos[cPos] || 0) + b.block.liquidCapacity;
                }
            }
        });
    }

    // Update each core's total storageCapacity to include chained vaults/containers
    cores.each(core => {
        const cPos = core.pos();
        core.storageCapacity = core.block.itemCapacity + (linkedByCore[cPos] || 0);
    });
}

// Public helper: inspect effective vaultRange for any placed building
function getEffectiveVaultRange(build) {
    if (!build) return 0;
    const pos = build.pos();
    if (activeVaultRangeByPos[pos] !== undefined) {
        return activeVaultRangeByPos[pos];
    }
    return getBaseVaultRange(build.block);
}


// ---------------------------------------------------------------------------
// Aero Drone Logistics System
//   - Aero (unit): 100 item capacity, no weapons, Flare HP/speed, built in
//     Air Factory (30 silicon, 20 titanium, 20 lead, 20s).
//   - Logistics Platform (3x3, vaultRange 1): supply + demand hub driven by
//     connected Unloaders (including those on linked vaults/containers).
//   - Aeronautical Beacon (2x2, radius 5 blocks): connects beacons & platforms
//     into networks that Aeros fly inside to haul items.
// ---------------------------------------------------------------------------
const BEACON_RADIUS_TILES = 5;
const BEACON_RADIUS_WORLD = BEACON_RADIUS_TILES * Vars.tilesize;

const logisticsPlatform = extend(StorageBlock, "logistics-platform", {
    size: 3,
    health: 450,
    hasItems: true,
    itemCapacity: 250,
    solid: true,
    update: true,
    category: Category.distribution,
    requirements: ItemStack.with(
        Items.titanium, 60,
        Items.silicon, 40,
        Items.lead, 50
    )
});

logisticsPlatform.buildType = () => extend(StorageBlock.StorageBuild, logisticsPlatform, {
    // Tracked by the logistics network controller
    acceptItem(source, item) {
        return this.items.get(item) < this.getMaximumAccepted(item);
    }
});

const aeronauticalBeacon = extend(Block, "aeronautical-beacon", {
    size: 2,
    health: 240, // Matches vanilla Large Power Node
    solid: true,
    update: true,
    hasPower: false,
    category: Category.distribution,
    requirements: ItemStack.with(
        Items.titanium, 10,
        Items.lead, 10,
        Items.silicon, 3
    ),
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        const wx = x * Vars.tilesize + this.offset;
        const wy = y * Vars.tilesize + this.offset;
        Drawf.dashCircle(wx, wy, BEACON_RADIUS_WORLD, Color.valueOf("4fd1ff"));
    }
});

aeronauticalBeacon.buildType = () => extend(Building, {
    draw() {
        this.super$draw();
    },
    drawSelect() {
        this.super$drawSelect();
        Drawf.dashCircle(this.x, this.y, BEACON_RADIUS_WORLD, Color.valueOf("4fd1ff"));
        const net = logisticsNetworkByPos[this.pos()];
        if (net && net.nodes) {
            Draw.color(Color.valueOf("9ef2ff"), 0.55);
            Lines.stroke(1.2);
            for (let i = 0; i < net.nodes.length; i++) {
                const other = net.nodes[i];
                if (!other || other === this || !other.added) continue;
                if (withinBeaconRange(this, other)) {
                    Lines.line(this.x, this.y, other.x, other.y);
                }
            }
            Draw.reset();
        }
    }
});

// ---------------------------------------------------------------------------
// Unloading Tunnel (2x2 directional fly-through block)
//   - IN side: back face (opposite block rotation)
//   - OUT side: front face (block rotation direction)
//   - Aeros drop carried items instantly with zero landing/takeoff delay,
//     ONLY if at least 100 free space remains (99 or less from full -> blocked).
// ---------------------------------------------------------------------------
const unloadingTunnel = extend(StorageBlock, "unloading-tunnel", {
    size: 2,
    health: 360,
    hasItems: true,
    itemCapacity: 400,
    solid: false,
    rotate: true,
    update: true,
    category: Category.distribution,
    requirements: ItemStack.with(
        Items.titanium, 50,
        Items.silicon, 35,
        Items.lead, 40
    )
});

unloadingTunnel.buildType = () => extend(StorageBlock.StorageBuild, unloadingTunnel, {
    acceptItem(source, item) {
        return this.items.get(item) < this.getMaximumAccepted(item);
    },
    getTunnelInPos() {
        const angle = this.rotation * 90 + 180;
        const offset = (this.block.size * 0.5 + 1.2) * Vars.tilesize;
        return new Vec2(
            this.x + Angles.trnsx(angle, offset),
            this.y + Angles.trnsy(angle, offset)
        );
    },
    getTunnelOutPos() {
        const angle = this.rotation * 90;
        const offset = (this.block.size * 0.5 + 1.2) * Vars.tilesize;
        return new Vec2(
            this.x + Angles.trnsx(angle, offset),
            this.y + Angles.trnsy(angle, offset)
        );
    },
    hasSpaceForAero(item) {
        const cap = this.getMaximumAccepted(item);
        const cur = this.items.get(item);
        // Must have at least 100 free space (99 or less from full -> Aeros cannot enter)
        return (cap - cur) >= 100;
    }
});

// Register Logistics Platform with vaultRange = 1 (explicitly verified)
setBaseVaultRange(logisticsPlatform, 1);

function withinBeaconRange(a, b) {
    if (!a || !b) return false;
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const maxDist = BEACON_RADIUS_WORLD + (a.block.size + b.block.size) * 0.5 * Vars.tilesize;
    return dx * dx + dy * dy <= maxDist * maxDist;
}

function isLogisticsNode(block) {
    return block === aeronauticalBeacon || block === logisticsPlatform || block === unloadingTunnel;
}

// Network caches rebuilt lazily on block build/destroy/world load
let logisticsDirty = true;
const logisticsNetworks = [];
const logisticsNetworkByPos = {};
const aeroUnitState = {}; // unitId -> { netId, phase, item, source, target }

function findConnectedUnloaderDemands(platform, team) {
    // Gather the platform itself + any StorageBlock directly linked to it (vaultRange 1)
    const connected = [platform];
    const visited = {};
    visited[platform.pos()] = true;

    if (platform.proximity) {
        for (let i = 0; i < platform.proximity.size; i++) {
            const n = platform.proximity.get(i);
            if (!n || n.team !== team) continue;
            if (isExpandableStorageBlock(n.block) && !visited[n.pos()]) {
                visited[n.pos()] = true;
                connected.push(n);
            }
        }
    }

    // Count every Unloader touching the platform or its linked storage blocks.
    // Each unloader configured for item X requests 10/s and adds 1 weighted task entry.
    const demands = []; // [{ item, rate: 10 }]
    const seenUnloaders = {};

    for (let i = 0; i < connected.length; i++) {
        const host = connected[i];
        if (!host.proximity) continue;
        for (let j = 0; j < host.proximity.size; j++) {
            const adj = host.proximity.get(j);
            if (!adj || adj.team !== team) continue;
            if (adj.block !== Blocks.unloader) continue;
            const uPos = adj.pos();
            if (seenUnloaders[uPos]) continue;
            seenUnloaders[uPos] = true;

            const item = adj.sortItem || (adj.config ? adj.config() : null);
            if (item && item instanceof Item) {
                demands.push({ item: item, rate: 10 });
            }
        }
    }

    return demands;
}

function rebuildLogisticsNetworks() {
    logisticsNetworks.length = 0;
    for (const k in logisticsNetworkByPos) delete logisticsNetworkByPos[k];
    if (!Vars.state.isGame()) return;

    const allNodes = [];
    Groups.build.each(b => {
        if (b && b.added && isLogisticsNode(b.block)) {
            allNodes.push(b);
        }
    });

    const visited = {};
    let nextId = 1;

    for (let i = 0; i < allNodes.length; i++) {
        const start = allNodes[i];
        if (visited[start.pos()]) continue;

        const net = {
            id: nextId++,
            team: start.team,
            nodes: [],
            platforms: [],
            tasks: [],        // Weighted list: [{ platform, item, rate }]
            taskCursor: 0
        };

        const queue = [start];
        visited[start.pos()] = true;

        let head = 0;
        while (head < queue.length) {
            const curr = queue[head++];
            net.nodes.push(curr);
            logisticsNetworkByPos[curr.pos()] = net;
            if (curr.block === logisticsPlatform || curr.block === unloadingTunnel) {
                net.platforms.push(curr);
            }

            for (let j = 0; j < allNodes.length; j++) {
                const cand = allNodes[j];
                if (visited[cand.pos()] || cand.team !== net.team) continue;
                if (withinBeaconRange(curr, cand)) {
                    visited[cand.pos()] = true;
                    queue.push(cand);
                }
            }
        }

        // Build weighted task list from all platforms' connected unloaders
        for (let p = 0; p < net.platforms.length; p++) {
            const plat = net.platforms[p];
            const demands = findConnectedUnloaderDemands(plat, net.team);
            for (let d = 0; d < demands.length; d++) {
                net.tasks.push({
                    platform: plat,
                    item: demands[d].item,
                    rate: demands[d].rate
                });
            }
        }

        logisticsNetworks.push(net);
    }
}

function findNetworkForUnit(unit) {
    for (let i = 0; i < logisticsNetworks.length; i++) {
        const net = logisticsNetworks[i];
        if (net.team !== unit.team) continue;
        for (let j = 0; j < net.nodes.length; j++) {
            const node = net.nodes[j];
            if (!node || !node.added) continue;
            const dx = unit.x - node.x;
            const dy = unit.y - node.y;
            if (dx * dx + dy * dy <= BEACON_RADIUS_WORLD * BEACON_RADIUS_WORLD) {
                return net;
            }
        }
    }
    return null;
}

function steerUnitToward(unit, tx, ty) {
    const dx = tx - unit.x;
    const dy = ty - unit.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 6) {
        const speed = unit.type.speed;
        const vx = (dx / dist) * speed;
        const vy = (dy / dist) * speed;
        unit.movePref(new Vec2(vx, vy));
        unit.lookAt(tx, ty);
    }
    return dist;
}

function findClosestNodeToUnit(net, unit) {
    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < net.nodes.length; i++) {
        const n = net.nodes[i];
        if (!n || !n.added) continue;
        const dx = n.x - unit.x;
        const dy = n.y - unit.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
            bestDistSq = d2;
            best = n;
        }
    }
    return best;
}

// Shortest path (by hop/distance) through connected logistics nodes
function computeNodePath(net, startNode, endNode) {
    if (!startNode || !endNode) return endNode ? [endNode] : [];
    if (startNode === endNode) return [endNode];

    const nodes = net.nodes;
    const nLen = nodes.length;
    const startIdx = nodes.indexOf(startNode);
    const endIdx = nodes.indexOf(endNode);
    if (startIdx < 0 || endIdx < 0) return [endNode];

    const dist = new Array(nLen).fill(Infinity);
    const prev = new Array(nLen).fill(-1);
    const visited = new Array(nLen).fill(false);
    dist[startIdx] = 0;

    for (let step = 0; step < nLen; step++) {
        let u = -1;
        let bestD = Infinity;
        for (let i = 0; i < nLen; i++) {
            if (!visited[i] && dist[i] < bestD) {
                bestD = dist[i];
                u = i;
            }
        }
        if (u === -1 || u === endIdx) break;
        visited[u] = true;

        const nu = nodes[u];
        if (!nu || !nu.added) continue;
        for (let v = 0; v < nLen; v++) {
            if (visited[v]) continue;
            const nv = nodes[v];
            if (!nv || !nv.added) continue;
            if (!withinBeaconRange(nu, nv)) continue;
            const dx = nv.x - nu.x;
            const dy = nv.y - nu.y;
            const alt = dist[u] + Math.sqrt(dx * dx + dy * dy);
            if (alt < dist[v]) {
                dist[v] = alt;
                prev[v] = u;
            }
        }
    }

    if (prev[endIdx] === -1) return [endNode];

    const path = [];
    let cur = endIdx;
    while (cur !== -1) {
        path.push(nodes[cur]);
        if (cur === startIdx) break;
        cur = prev[cur];
    }
    path.reverse();
    // Skip startNode if the unit is already near it
    if (path.length > 1 && path[0] === startNode) {
        path.shift();
    }
    return path;
}

const LAND_TAKEOFF_TICKS = 75; // 1.25 seconds at 60 ticks/sec

function findClosestSourcePlatform(net, item, targetPlatform, unit) {
    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < net.platforms.length; i++) {
        const p = net.platforms[i];
        if (!p || !p.added || p === targetPlatform) continue;
        // Unloading Tunnels are drop-off only (not sources)
        if (p.block === unloadingTunnel) continue;
        if (p.items.get(item) <= 0) continue;
        const dx = p.x - unit.x;
        const dy = p.y - unit.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
            bestDistSq = d2;
            best = p;
        }
    }
    return best;
}

function updateAeroLogistics() {
    if (!Vars.state.isGame()) return;
    const aeroType = Vars.content.unit(MOD_PREFIX + "aero");
    if (!aeroType) return;

    Groups.unit.each(unit => {
        if (!unit || unit.type !== aeroType || unit.dead) return;
        const uid = unit.id;
        let state = aeroUnitState[uid];

        if (!state) {
            const net = findNetworkForUnit(unit);
            if (!net) return;
            state = { netId: net.id, phase: "idle", item: null, source: null, target: null, path: [], pathIndex: 0, timer: 0 };
            aeroUnitState[uid] = state;
        }

        const net = logisticsNetworks.find(n => n.id === state.netId);
        if (!net || net.tasks.length === 0) {
            delete aeroUnitState[uid];
            return;
        }

        // Phase 1: Idle -> pick next weighted task (e.g. sand, sand, coal, silicon)
        if (state.phase === "idle") {
            const attempts = net.tasks.length;
            for (let a = 0; a < attempts; a++) {
                const task = net.tasks[net.taskCursor % net.tasks.length];
                net.taskCursor = (net.taskCursor + 1) % net.tasks.length;
                if (!task || !task.platform || !task.platform.added) continue;

                // If target is an Unloading Tunnel, skip while it has 99 or less free space
                if (task.platform.block === unloadingTunnel && !task.platform.hasSpaceForAero(task.item)) {
                    continue;
                }

                const src = findClosestSourcePlatform(net, task.item, task.platform, unit);
                if (src) {
                    const startNode = findClosestNodeToUnit(net, unit);
                    state.item = task.item;
                    state.source = src;
                    state.target = task.platform;
                    state.path = computeNodePath(net, startNode, src);
                    state.pathIndex = 0;
                    state.timer = 0;
                    state.phase = "to_source";
                    break;
                }
            }
            return;
        }

        // Phase 2: Fly node-by-node to source Logistics Platform
        if (state.phase === "to_source") {
            if (!state.source || !state.source.added || !state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            const waypoint = (state.path && state.pathIndex < state.path.length)
                ? state.path[state.pathIndex]
                : state.source;
            if (!waypoint || !waypoint.added) {
                state.phase = "idle";
                return;
            }
            const dist = steerUnitToward(unit, waypoint.x, waypoint.y);
            const isFinal = !state.path || state.pathIndex >= state.path.length - 1;
            if (dist <= 20) {
                if (!isFinal) {
                    state.pathIndex++;
                } else {
                    unit.vel.setZero();
                    state.timer = LAND_TAKEOFF_TICKS;
                    state.phase = "landing_source";
                }
            }
            return;
        }

        // Phase 2b: Land at source (1.25s), then load instantly
        if (state.phase === "landing_source") {
            if (!state.source || !state.source.added || !state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            unit.vel.setZero();
            state.timer -= Time.delta;
            if (state.timer <= 0) {
                const available = state.source.items.get(state.item);
                const space = unit.type.itemCapacity - unit.stack.amount;
                const take = Math.min(available, space);
                if (take > 0) {
                    state.source.items.remove(state.item, take);
                    unit.addItem(state.item, take);
                    state.timer = LAND_TAKEOFF_TICKS;
                    state.phase = "takeoff_source";
                } else {
                    state.phase = "idle";
                }
            }
            return;
        }

        // Phase 2c: Take off from source (1.25s), then head node-by-node to target
        if (state.phase === "takeoff_source") {
            unit.vel.setZero();
            state.timer -= Time.delta;
            if (state.timer <= 0) {
                const fullPath = computeNodePath(net, state.source, state.target);
                if (state.target && state.target.block === unloadingTunnel) {
                    // Fly through intermediate nodes first, then enter tunnel IN side
                    if (fullPath.length > 0 && fullPath[fullPath.length - 1] === state.target) {
                        fullPath.pop();
                    }
                    state.path = fullPath;
                    state.pathIndex = 0;
                    state.phase = "to_tunnel_in";
                } else {
                    state.path = fullPath;
                    state.pathIndex = 0;
                    state.phase = "to_target";
                }
            }
            return;
        }

        // Phase 3A: Fly node-by-node to target Logistics Platform
        if (state.phase === "to_target") {
            if (!state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            const waypoint = (state.path && state.pathIndex < state.path.length)
                ? state.path[state.pathIndex]
                : state.target;
            if (!waypoint || !waypoint.added) {
                state.phase = "idle";
                return;
            }
            const dist = steerUnitToward(unit, waypoint.x, waypoint.y);
            const isFinal = !state.path || state.pathIndex >= state.path.length - 1;
            if (dist <= 20) {
                if (!isFinal) {
                    state.pathIndex++;
                } else {
                    unit.vel.setZero();
                    state.timer = LAND_TAKEOFF_TICKS;
                    state.phase = "landing_target";
                }
            }
            return;
        }

        // Phase 3A-b: Land at target (1.25s), then unload instantly (or wait if full)
        if (state.phase === "landing_target") {
            if (!state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            unit.vel.setZero();
            state.timer -= Time.delta;
            if (state.timer <= 0) {
                state.phase = "unloading_target";
            }
            return;
        }

        // Phase 3A-c: Unload instantly when pad has space; hold if full
        if (state.phase === "unloading_target") {
            if (!state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            unit.vel.setZero();
            const carrying = unit.stack.amount;
            if (carrying <= 0 || !unit.stack.item) {
                state.timer = LAND_TAKEOFF_TICKS;
                state.phase = "takeoff_target";
                return;
            }
            const cap = state.target.getMaximumAccepted(unit.stack.item);
            const room = Math.max(0, cap - state.target.items.get(unit.stack.item));
            if (room > 0) {
                const drop = Math.min(carrying, room);
                state.target.items.add(unit.stack.item, drop);
                unit.stack.amount -= drop;
                if (unit.stack.amount <= 0) {
                    unit.clearItem();
                    state.timer = LAND_TAKEOFF_TICKS;
                    state.phase = "takeoff_target";
                }
            }
            // If pad is full (room === 0), stay in unloading_target until space opens
            return;
        }

        // Phase 3A-d: Take off from target (1.25s), then return to idle
        if (state.phase === "takeoff_target") {
            unit.vel.setZero();
            state.timer -= Time.delta;
            if (state.timer <= 0) {
                state.phase = "idle";
                state.source = null;
                state.target = null;
                state.item = null;
            }
            return;
        }

        // Phase 3B: Unloading Tunnel - fly node-by-node, then to IN side; enter ONLY if >= 100 space remains
        if (state.phase === "to_tunnel_in") {
            if (!state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            if (state.path && state.pathIndex < state.path.length) {
                const waypoint = state.path[state.pathIndex];
                if (!waypoint || !waypoint.added) {
                    state.phase = "idle";
                    return;
                }
                const wDist = steerUnitToward(unit, waypoint.x, waypoint.y);
                if (wDist <= 20) {
                    state.pathIndex++;
                }
                return;
            }
            const inPos = state.target.getTunnelInPos();
            const dist = steerUnitToward(unit, inPos.x, inPos.y);
            if (dist <= 12) {
                const item = unit.stack.item || state.item;
                if (state.target.hasSpaceForAero(item)) {
                    // Instant drop upon entering tunnel
                    const carrying = unit.stack.amount;
                    if (carrying > 0 && item) {
                        state.target.items.add(item, carrying);
                        unit.clearItem();
                    }
                    state.phase = "to_tunnel_out";
                } else {
                    // 99 or less from full -> cannot enter; hover outside IN side
                    unit.vel.setZero();
                }
            }
            return;
        }

        // Phase 3B-b: Fly straight out the OUT side of the Unloading Tunnel
        if (state.phase === "to_tunnel_out") {
            if (!state.target || !state.target.added) {
                state.phase = "idle";
                return;
            }
            const outPos = state.target.getTunnelOutPos();
            const dist = steerUnitToward(unit, outPos.x, outPos.y);
            if (dist <= 12) {
                state.phase = "idle";
                state.source = null;
                state.target = null;
                state.item = null;
            }
        }
    });
}


// ---------------------------------------------------------------------------
// Custom Turret: Hexa (True Cornerless 5x5 Multi-Block)
//   - Center block ("hexa"): 3x3 placed by the player (draws full 5x5 corner-cut sprite)
//   - 12 invisible 1x1 edge sub-blocks ("hexa-part") around the 4 sides:
//       North: (-1,+2),(0,+2),(+1,+2)   South: (-1,-2),(0,-2),(+1,-2)
//       East:  (+2,-1),(+2,0),(+2,+1)   West:  (-2,-1),(-2,0),(-2,+1)
//   - The 4 outer 1x1 corners (-2,-2),(-2,+2),(+2,-2),(+2,+2) stay COMPLETELY EMPTY:
//     ground units walk through them, bullets pass through them, and players can build there!
//   - Health, items (ammo), liquids (coolant), and destruction are all linked to the center.
// ---------------------------------------------------------------------------
const HEXA_RANGE_WORLD = 25 * Vars.tilesize; // 25 blocks
const HEXA_BASE_ROT_SPEED = 6.0;             // deg / tick
const HEXA_BASE_COOLDOWN = 10.0;             // ticks
const HEXA_FIRE_CONE_DEG = 8.0;              // half-angle tolerance in front of barrel

const HEXA_EDGE_OFFSETS = [
    // North
    [-1, 2], [0, 2], [1, 2],
    // South
    [-1, -2], [0, -2], [1, -2],
    // East
    [2, -1], [2, 0], [2, 1],
    // West
    [-2, -1], [-2, 0], [-2, 1]
];

const hexaAmmoBullets = {}; // populated in ContentInitEvent once modded items load

// ---------------------------------------------------------------------------
// Unified Invisible 1x1 Proxy Block: hitbox-block
// Shared by Hexa (cornerless 5x5) and Payload Launch/Landing Pads (octagonal 7x7).
// Forwards health, items, liquids, payloads, and removal to its linked center block.
// ---------------------------------------------------------------------------
const hitboxBlock = extend(Block, "hitbox-block", {
    size: 1,
    health: 3200,
    solid: true,
    update: false,
    hasPower: true,
    hasItems: true,
    itemCapacity: 30,
    hasLiquids: true,
    liquidCapacity: 40,
    acceptsItems: true,
    acceptsPayload: true,
    destructible: true,
    targetable: true,
    buildVisibility: BuildVisibility.hidden,
    inEditor: false,
    draw() {},
    drawCracks() {},
    drawTeam() {}
});

hitboxBlock.buildType = () => extend(Building, {
    centerPos: -1,
    removing: false,

    getCenter() {
        if (this.centerPos === -1) return null;
        const b = Vars.world.build(this.centerPos);
        if (!b || !b.added) return null;
        return (b.block === hexaTurret || b.block === payloadLaunchPad || b.block === payloadLandingPad) ? b : null;
    },

    draw() {},

    acceptItem(source, item) {
        const c = this.getCenter();
        return c ? c.acceptItem(source, item) : false;
    },

    handleItem(source, item) {
        const c = this.getCenter();
        if (c) c.handleItem(source, item);
    },

    acceptLiquid(source, liquid) {
        const c = this.getCenter();
        return c ? c.acceptLiquid(source, liquid) : false;
    },

    handleLiquid(source, liquid, amount) {
        const c = this.getCenter();
        if (c) c.handleLiquid(source, liquid, amount);
    },

    acceptPayload(source, payload) {
        const c = this.getCenter();
        return c ? c.acceptPayload(source, payload) : false;
    },

    handlePayload(source, payload) {
        const c = this.getCenter();
        if (c) c.handlePayload(source, payload);
    },

    damage(amount) {
        const c = this.getCenter();
        if (c) {
            c.damage(amount);
            this.health = c.health;
        } else {
            this.super$damage(amount);
        }
    },

    onDestroyed() {
        this.super$onDestroyed();
        if (!this.removing) {
            const c = this.getCenter();
            if (c && !c.removing) {
                c.removing = true;
                c.tile.remove();
            }
        }
    },

    onRemoved() {
        this.super$onRemoved();
        if (!this.removing) {
            const c = this.getCenter();
            if (c && !c.removing) {
                c.removing = true;
                c.tile.remove();
            }
        }
    },

    write(write) {
        this.super$write(write);
        write.i(this.centerPos);
    },

    read(read, revision) {
        this.super$read(read, revision);
        this.centerPos = read.i();
    }
});

// Center 3x3 Hexa block placed by the player
const hexaTurret = extend(Block, "hexa", {
    size: 3,
    health: 3200,
    solid: true,
    update: true,
    hasItems: true,
    itemCapacity: 30,
    hasLiquids: true,
    liquidCapacity: 40,
    acceptsItems: true,
    category: Category.turret,
    requirements: ItemStack.with(
        Items.copper, 400,
        Items.titanium, 300,
        Items.silicon, 250,
        Items.thorium, 200
    ),
    canPlaceOn(tile, team, rotation) {
        if (!tile) return false;
        // Verify all 12 edge tiles are inside the map and buildable (corners stay free!)
        for (let i = 0; i < HEXA_EDGE_OFFSETS.length; i++) {
            const ox = HEXA_EDGE_OFFSETS[i][0];
            const oy = HEXA_EDGE_OFFSETS[i][1];
            const t = Vars.world.tile(tile.x + ox, tile.y + oy);
            if (!t || !Build.validPlace(hitboxBlock, team, t.x, t.y, 0)) {
                return false;
            }
        }
        return true;
    },
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        const wx = x * Vars.tilesize + this.offset;
        const wy = y * Vars.tilesize + this.offset;
        Drawf.dashCircle(wx, wy, HEXA_RANGE_WORLD, Color.valueOf("4fd1ff"));

        // Highlight the 12 edge sub-tiles (leaving the 4 corners visually empty)
        Draw.color(valid ? Color.valueOf("00ffff") : Pal.remove, 0.4);
        for (let i = 0; i < HEXA_EDGE_OFFSETS.length; i++) {
            const tx = (x + HEXA_EDGE_OFFSETS[i][0]) * Vars.tilesize;
            const ty = (y + HEXA_EDGE_OFFSETS[i][1]) * Vars.tilesize;
            Fill.square(tx, ty, Vars.tilesize * 0.46);
        }
        Draw.reset();
    }
});

function buildHexaBulletTypes() {
    const aluminum = Vars.content.item(MOD_PREFIX + "aluminum");
    const uranium = Vars.content.item(MOD_PREFIX + "uranium");
    const plutonium = Vars.content.item(MOD_PREFIX + "plutonium");

    if (aluminum) {
        const b = new BasicBulletType(6.5, 28);
        b.width = 7;
        b.height = 12;
        b.lifetime = HEXA_RANGE_WORLD / 6.5 + 4;
        b.frontColor = Color.valueOf("eef4fa");
        b.backColor = Color.valueOf("c2cbd4");
        hexaAmmoBullets[aluminum.id] = b;
    }

    if (Items.surgeAlloy) {
        const b = new BasicBulletType(7.0, 55);
        b.width = 8;
        b.height = 14;
        b.lifetime = HEXA_RANGE_WORLD / 7.0 + 4;
        b.lightning = 2;
        b.lightningDamage = 18;
        b.lightningLength = 6;
        b.frontColor = Color.valueOf("fff6b8");
        b.backColor = Color.valueOf("ffd95a");
        hexaAmmoBullets[Items.surgeAlloy.id] = b;
    }

    if (uranium) {
        const b = new BasicBulletType(5.8, 70);
        b.width = 9;
        b.height = 15;
        b.lifetime = HEXA_RANGE_WORLD / 5.8 + 4;
        b.splashDamage = 30;
        b.splashDamageRadius = 24;
        b.frontColor = Color.valueOf("d6ffd1");
        b.backColor = Color.valueOf("6bff5e");
        hexaAmmoBullets[uranium.id] = b;
    }

    if (plutonium) {
        const b = new BasicBulletType(5.4, 110);
        b.width = 11;
        b.height = 17;
        b.lifetime = HEXA_RANGE_WORLD / 5.4 + 4;
        b.splashDamage = 55;
        b.splashDamageRadius = 36;
        b.frontColor = Color.valueOf("ffd1e6");
        b.backColor = Color.valueOf("e8569c");
        hexaAmmoBullets[plutonium.id] = b;
    }
}

function hasEnemyInBarrelCone(build, gx, gy, barrelAngle) {
    let found = false;

    // Check enemy units within 25 blocks & in front of barrel
    Units.nearbyEnemies(build.team, gx - HEXA_RANGE_WORLD, gy - HEXA_RANGE_WORLD,
        HEXA_RANGE_WORLD * 2, HEXA_RANGE_WORLD * 2, u => {
            if (found || !u || u.dead) return;
            const dx = u.x - gx;
            const dy = u.y - gy;
            const d2 = dx * dx + dy * dy;
            if (d2 > HEXA_RANGE_WORLD * HEXA_RANGE_WORLD) return;
            const ang = Angles.angle(gx, gy, u.x, u.y);
            if (Angles.angleDist(barrelAngle, ang) <= HEXA_FIRE_CONE_DEG) {
                found = true;
            }
        });
    if (found) return true;

    // Check enemy buildings within 25 blocks & in front of barrel
    Vars.indexer.eachBlock(null, gx, gy, HEXA_RANGE_WORLD,
        other => other.team !== build.team && other.team !== Team.derelict && other.block.targetable,
        other => {
            if (found) return;
            const ang = Angles.angle(gx, gy, other.x, other.y);
            if (Angles.angleDist(barrelAngle, ang) <= HEXA_FIRE_CONE_DEG) {
                found = true;
            }
        });
    return found;
}

hexaTurret.buildType = () => extend(Building, {
    hexAngle: 0,
    gunCooldowns: [0, 0, 0, 0, 0, 0],
    shotsRemaining: 0,
    activeAmmo: null,
    removing: false,
    partsSpawned: false,

    placeEdgeParts() {
        if (this.partsSpawned) return;
        this.partsSpawned = true;
        const cPos = this.pos();
        for (let i = 0; i < HEXA_EDGE_OFFSETS.length; i++) {
            const tx = this.tileX() + HEXA_EDGE_OFFSETS[i][0];
            const ty = this.tileY() + HEXA_EDGE_OFFSETS[i][1];
            const t = Vars.world.tile(tx, ty);
            if (t && t.block() === Blocks.air) {
                t.setBlock(hitboxBlock, this.team, 0);
                if (t.build) {
                    t.build.centerPos = cPos;
                    t.build.health = this.health;
                }
            } else if (t && t.build && t.build.block === hitboxBlock) {
                t.build.centerPos = cPos;
            }
        }
    },

    removeEdgeParts() {
        this.removing = true;
        for (let i = 0; i < HEXA_EDGE_OFFSETS.length; i++) {
            const tx = this.tileX() + HEXA_EDGE_OFFSETS[i][0];
            const ty = this.tileY() + HEXA_EDGE_OFFSETS[i][1];
            const t = Vars.world.tile(tx, ty);
            if (t && t.build && t.build.block === hitboxBlock && t.build.centerPos === this.pos()) {
                t.build.removing = true;
                t.remove();
            }
        }
    },

    placed() {
        this.super$placed();
        this.placeEdgeParts();
    },

    onDestroyed() {
        this.super$onDestroyed();
        this.removeEdgeParts();
    },

    onRemoved() {
        this.super$onRemoved();
        this.removeEdgeParts();
    },

    acceptItem(source, item) {
        return hexaAmmoBullets[item.id] !== undefined && this.items.get(item) < hexaTurret.itemCapacity;
    },

    acceptLiquid(source, liquid) {
        return (liquid === Liquids.water || liquid === Liquids.cryofluid) &&
            this.liquids.get(liquid) < hexaTurret.liquidCapacity;
    },

    getLiquidMultiplier() {
        if (this.liquids.get(Liquids.cryofluid) > 0.05) {
            return { mult: 4.0, liquid: Liquids.cryofluid };
        }
        if (this.liquids.get(Liquids.water) > 0.05) {
            return { mult: 2.0, liquid: Liquids.water };
        }
        return { mult: 1.0, liquid: null };
    },

    ensureLoadedAmmo() {
        if (this.shotsRemaining > 0 && this.activeAmmo && hexaAmmoBullets[this.activeAmmo.id]) {
            return true;
        }
        // Pick highest-tier available ammo: plutonium > uranium > surge > aluminum
        const order = [
            Vars.content.item(MOD_PREFIX + "plutonium"),
            Vars.content.item(MOD_PREFIX + "uranium"),
            Items.surgeAlloy,
            Vars.content.item(MOD_PREFIX + "aluminum")
        ];
        for (let i = 0; i < order.length; i++) {
            const it = order[i];
            if (it && hexaAmmoBullets[it.id] && this.items.get(it) > 0) {
                this.items.remove(it, 1);
                this.activeAmmo = it;
                this.shotsRemaining = 6; // 1 item per 6 bullets
                return true;
            }
        }
        return false;
    },

    updateTile() {
        if (!this.partsSpawned) {
            this.placeEdgeParts();
        }

        const dt = Time.delta;
        const cool = this.getLiquidMultiplier();

        if (cool.liquid) {
            this.liquids.remove(cool.liquid, 0.08 * dt);
        }

        // Rotate hexagon: 6 deg/tick base (12 water, 24 cryofluid)
        this.hexAngle = (this.hexAngle + HEXA_BASE_ROT_SPEED * cool.mult * dt) % 360;

        const baseRadius = 14;
        const cooldownTicks = HEXA_BASE_COOLDOWN / cool.mult;

        for (let i = 0; i < 6; i++) {
            if (this.gunCooldowns[i] > 0) {
                this.gunCooldowns[i] -= dt;
            }
            if (this.gunCooldowns[i] > 0) continue;

            const barrelAngle = (this.hexAngle + i * 60) % 360;
            const gx = this.x + Angles.trnsx(barrelAngle, baseRadius);
            const gy = this.y + Angles.trnsy(barrelAngle, baseRadius);

            if (hasEnemyInBarrelCone(this, gx, gy, barrelAngle) && this.ensureLoadedAmmo()) {
                const bullet = hexaAmmoBullets[this.activeAmmo.id];
                bullet.create(this, this.team, gx, gy, barrelAngle);
                this.gunCooldowns[i] = cooldownTicks;
                this.shotsRemaining--;
                if (this.shotsRemaining <= 0) {
                    this.shotsRemaining = 0;
                }
            }
        }
    },

    draw() {
        // Draw the full 5x5 corner-cut sprite across the center + 12 edge tiles
        const fullSize = 5 * Vars.tilesize;
        Draw.rect(hexaTurret.region, this.x, this.y, fullSize, fullSize);

        // Rotating central hexagon
        Draw.color(Color.valueOf("0f4c5c"));
        Fill.poly(this.x, this.y, 6, 15, this.hexAngle);
        Draw.color(Color.valueOf("9ef2ff"));
        Lines.stroke(1.4);
        Lines.poly(this.x, this.y, 6, 15, this.hexAngle);

        // 6 barrels mounted at the center of each hexagon side
        for (let i = 0; i < 6; i++) {
            const ang = this.hexAngle + i * 60;
            const bx = this.x + Angles.trnsx(ang, 14);
            const by = this.y + Angles.trnsy(ang, 14);
            Draw.color(Color.valueOf("e0fbff"));
            Fill.rect(bx, by, 7, 3.2, ang);
        }
        Draw.reset();
    },

    drawSelect() {
        this.super$drawSelect();
        Drawf.dashCircle(this.x, this.y, HEXA_RANGE_WORLD, Color.valueOf("4fd1ff"));
    },

    write(write) {
        this.super$write(write);
        write.f(this.hexAngle);
        write.s(this.shotsRemaining);
        write.s(this.activeAmmo ? this.activeAmmo.id : -1);
        write.bool(this.partsSpawned);
    },

    read(read, revision) {
        this.super$read(read, revision);
        this.hexAngle = read.f();
        this.shotsRemaining = read.s();
        const aid = read.s();
        this.activeAmmo = aid >= 0 ? Vars.content.item(aid) : null;
        this.partsSpawned = read.bool();
    }
});


// ---------------------------------------------------------------------------
// Turret: Blast (3x3 PowerTurret, researched after Lancer)
// Fires a large shockwave every 2 seconds (120 ticks):
//   - Requires Power + Air gas to fire
//   - Optional Blast Compound booster increases shockwave speed (1.75x)
//   - 250 damage to ground units, 500 damage to naval units
//   - Travels at 4 blocks/s on land, 10 blocks/s on water (7 / 17.5 when boosted)
//   - Damage decays by 25 per second after firing
//   - Accepts liquid coolants to reload faster
// ---------------------------------------------------------------------------
const blastShockwaveBullet = extend(BulletType, {
    speed: (4 * Vars.tilesize) / 60,
    lifetime: 600,
    damage: 250,
    hitSize: 28,
    pierce: true,
    pierceCap: -1,
    collidesTiles: false,
    collidesAir: false,
    collidesGround: true,
    hittable: false,
    absorbable: false,
    reflectable: false,
    keepVelocity: false,
    shootEffect: Fx.shockwave,
    hitEffect: Fx.hitLancer,
    despawnEffect: Fx.none,

    update(b) {
        this.super$update(b);
        const tile = Vars.world.tileWorld(b.x, b.y);
        const onWater = tile != null && tile.floor() != null && tile.floor().isLiquid;
        const boosted = b.data != null && b.data.boosted === true;
        const speedMul = boosted ? 1.75 : 1.0;
        const targetSpeed = ((onWater ? 10 : 4) * speedMul * Vars.tilesize) / 60;
        b.vel.setLength(targetSpeed);
    },

    hitEntity(b, entity, health) {
        if (!(entity instanceof Unit) || entity.isFlying()) return;
        const isNaval = entity.type != null && entity.type.naval;
        const baseDmg = isNaval ? 500 : 250;
        const elapsedSec = b.time / 60;
        const finalDmg = Math.max(0, baseDmg - 25 * elapsedSec);
        if (finalDmg > 0) {
            entity.damage(finalDmg);
        }
    },

    draw(b) {
        const tile = Vars.world.tileWorld(b.x, b.y);
        const onWater = tile != null && tile.floor() != null && tile.floor().isLiquid;
        const boosted = b.data != null && b.data.boosted === true;
        const fade = Math.max(0.15, 1 - b.fin() * 0.75);
        const rot = b.rotation();
        const radius = 26 + b.fin() * 14;

        const outerColor = boosted
            ? Color.valueOf("ff9c42")
            : (onWater ? Color.valueOf("7cf4ff") : Color.valueOf("a8e6ff"));
        const innerColor = boosted ? Color.valueOf("ffe5b4") : Color.white;

        Draw.color(outerColor, fade);
        Lines.stroke(4.5 * fade);
        Lines.arc(b.x, b.y, radius, 0.34, rot - 61);

        Draw.color(innerColor, fade * 0.9);
        Lines.stroke(2.0 * fade);
        Lines.arc(b.x, b.y, radius - 3, 0.28, rot - 50);
        Draw.reset();
    }
});

const blastTurret = extend(PowerTurret, "blast", {
    size: 3,
    health: 1650,
    range: 240,
    reload: 120,
    rotateSpeed: 4.5,
    shootCone: 15,
    shootY: 10,
    targetAir: false,
    targetGround: true,
    hasPower: true,
    hasItems: true,
    itemCapacity: 10,
    acceptsItems: true,
    hasLiquids: true,
    liquidCapacity: 30,
    coolantMultiplier: 2.0,
    shootType: blastShockwaveBullet,
    shootSound: Sounds.shockBlast,
    category: Category.turret,
    requirements: ItemStack.with(
        Items.copper, 300,
        Items.lead, 220,
        Items.titanium, 180,
        Items.silicon, 180
    )
});
blastTurret.consumePower(10.0);
blastTurret.consumeCoolant(0.25);
blastTurret.consumeItem(Items.blastCompound, 1).boost();

blastTurret.buildType = () => extend(PowerTurret.PowerTurretBuild, blastTurret, {
    acceptItem(source, item) {
        return item === Items.blastCompound && this.items.get(item) < blastTurret.itemCapacity;
    },

    handleBullet(bullet, offsetX, offsetY, angleOffset) {
        this.super$handleBullet(bullet, offsetX, offsetY, angleOffset);
        if (bullet && this.items.get(Items.blastCompound) >= 1) {
            this.items.remove(Items.blastCompound, 1);
            bullet.data = { boosted: true };
        }
    }
});


// ---------------------------------------------------------------------------
// Defense Blocks: Magnetic & Attractor
//   - Magnetic (3x3, power 4.0/tick = 240/s): pulls all enemy bullets in range inward.
//     Researched after Force Projector (50x build cost).
//   - Attractor (3x3, power 8.0/tick = 480/s): redirects all enemy units & missiles
//     within a 25-block radius to attack it instead.
//     Researched after Magnetic (50x build cost).
// ---------------------------------------------------------------------------
const MAGNETIC_RANGE_WORLD = 18 * Vars.tilesize;  // 18 blocks pull radius
const ATTRACTOR_RANGE_WORLD = 25 * Vars.tilesize; // 25 blocks taunt radius

const magneticBlock = extend(Block, "magnetic", {
    size: 3,
    health: 2200,
    solid: true,
    update: true,
    hasPower: true,
    category: Category.defense,
    requirements: ItemStack.with(
        Items.copper, 1000,
        Items.titanium, 250,
        Items.thorium, 100,
        Items.plastanium, 100
    ),
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        const wx = x * Vars.tilesize + this.offset;
        const wy = y * Vars.tilesize + this.offset;
        Drawf.dashCircle(wx, wy, MAGNETIC_RANGE_WORLD, Color.valueOf("00ffff"));
    }
});
magneticBlock.consumePower(4.0);

magneticBlock.buildType = () => extend(Building, {
    updateTile() {
        const eff = this.power ? this.power.status : 0;
        if (eff <= 0.05) return;

        const dt = Time.delta;
        const bx = this.x;
        const by = this.y;
        const rSq = MAGNETIC_RANGE_WORLD * MAGNETIC_RANGE_WORLD;

        Groups.bullet.each(b => {
            if (!b || b.team === this.team || !b.vel) return;
            const dx = bx - b.x;
            const dy = by - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > rSq || d2 < 1) return;

            const dist = Math.sqrt(d2);
            const speed = Math.max(b.vel.len(), 0.5);
            const pullStrength = 0.55 * eff * dt;
            // Bend velocity toward the Magnetic block so bullets curve straight into it
            b.vel.add((dx / dist) * pullStrength, (dy / dist) * pullStrength);
            b.vel.setLength(speed);
        });
    },
    drawSelect() {
        this.super$drawSelect();
        Drawf.dashCircle(this.x, this.y, MAGNETIC_RANGE_WORLD, Color.valueOf("00ffff"));
    }
});

const attractorBlock = extend(Block, "attractor", {
    size: 3,
    health: 4000,
    solid: true,
    update: true,
    hasPower: true,
    category: Category.defense,
    requirements: ItemStack.with(
        Items.copper, 2000,
        Items.titanium, 500,
        Items.thorium, 200,
        Items.plastanium, 200,
        Items.surgeAlloy, 100,
        Items.metaglass, 500
    ),
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        const wx = x * Vars.tilesize + this.offset;
        const wy = y * Vars.tilesize + this.offset;
        Drawf.dashCircle(wx, wy, ATTRACTOR_RANGE_WORLD, Color.valueOf("ff6b6b"));
    }
});
attractorBlock.consumePower(8.0); // Double Magnetic's power draw

attractorBlock.buildType = () => extend(Building, {
    updateTile() {
        const eff = this.power ? this.power.status : 0;
        if (eff <= 0.05) return;

        const dt = Time.delta;
        const bx = this.x;
        const by = this.y;
        const rSq = ATTRACTOR_RANGE_WORLD * ATTRACTOR_RANGE_WORLD;

        // 1. Draw attention of all enemy units within 25 blocks
        Units.nearbyEnemies(this.team, bx - ATTRACTOR_RANGE_WORLD, by - ATTRACTOR_RANGE_WORLD,
            ATTRACTOR_RANGE_WORLD * 2, ATTRACTOR_RANGE_WORLD * 2, u => {
                if (!u || u.dead) return;
                const dx = bx - u.x;
                const dy = by - u.y;
                if (dx * dx + dy * dy > rSq) return;

                // Redirect unit's AI target / aim toward the Attractor
                u.lookAt(bx, by);
                if (u.controller && u.controller() != null) {
                    try {
                        const ctrl = u.controller();
                        ctrl.target = this;
                    } catch (ignored) {}
                }
                // Force missile-type units to steer directly at the Attractor
                if (u.type && u.type.missile && u.vel) {
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist > 1) {
                        const spd = Math.max(u.vel.len(), u.type.speed || 2);
                        u.vel.set((dx / dist) * spd, (dy / dist) * spd);
                    }
                }
            });

        // 2. Pull homing/missile enemy bullets within 25 blocks straight toward the Attractor
        Groups.bullet.each(b => {
            if (!b || b.team === this.team || !b.vel) return;
            const isMissile = b.type && (b.type.homingPower > 0 || b.type instanceof MissileBulletType);
            if (!isMissile) return;

            const dx = bx - b.x;
            const dy = by - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > rSq || d2 < 1) return;

            const dist = Math.sqrt(d2);
            const speed = Math.max(b.vel.len(), 0.5);
            b.vel.add((dx / dist) * 0.9 * eff * dt, (dy / dist) * 0.9 * eff * dt);
            b.vel.setLength(speed);
        });
    },
    drawSelect() {
        this.super$drawSelect();
        Drawf.dashCircle(this.x, this.y, ATTRACTOR_RANGE_WORLD, Color.valueOf("ff6b6b"));
    }
});


// ---------------------------------------------------------------------------
// Custom Planet Generators for the Helios Star System
//   - Aurelia: flatter, less empty than Serpulo (cold cyan palette + custom ores)
//   - Korvax:  Erekir-style terrain with slag pools, zero water, red-orange palette
//   - Thalassa (and moons): standard SerpuloPlanetGenerator
// ---------------------------------------------------------------------------
function getCustomOreList() {
    return [
        { block: Vars.content.block(MOD_PREFIX + "ore-aluminum"),  scale: 24.5, thresh: 0.87 },
        { block: Vars.content.block(MOD_PREFIX + "ore-zinc"),      scale: 24.5, thresh: 0.87 },
        { block: Vars.content.block(MOD_PREFIX + "ore-tin"),       scale: 24.5, thresh: 0.87 },
        { block: Vars.content.block(MOD_PREFIX + "ore-gold"),      scale: 25.0, thresh: 0.89 },
        { block: Vars.content.block(MOD_PREFIX + "ore-tungsten"),  scale: 25.5, thresh: 0.90 },
        { block: Vars.content.block(MOD_PREFIX + "ore-uranium"),   scale: 26.5, thresh: 0.91 },
        { block: Vars.content.block(MOD_PREFIX + "ore-plutonium"), scale: 27.0, thresh: 0.92 }
    ];
}

function canLaunchToHelios() {
    return mindustrialRevolution.unlocked();
}

function createThalassaGenerator() {
    return extend(SerpuloPlanetGenerator, {
        allowLanding(sector) {
            return canLaunchToHelios();
        },
        allowAcceleratorLanding(sector) {
            return canLaunchToHelios();
        }
    });
}

function createAureliaGenerator() {
    const customOres = getCustomOreList();
    return extend(SerpuloPlanetGenerator, {
        allowLanding(sector) {
            return canLaunchToHelios();
        },
        allowAcceleratorLanding(sector) {
            return canLaunchToHelios();
        },
        // Compress height variation so Aurelia sectors are flatter with less empty wall space
        rawHeight(position) {
            const h = this.super$rawHeight(position);
            return Mathf.clamp(0.46 + (h - 0.5) * 0.42);
        },
        getColor(position) {
            return Color.valueOf("1b5f7a").lerp(
                Color.valueOf("6be4ff"),
                Mathf.clamp(this.rawHeight(position))
            );
        },
        generate() {
            this.super$generate();

            // Thin out isolated interior rock/wall spikes for flatter, more open buildable space
            const w = this.tiles.width;
            const h = this.tiles.height;
            for (let x = 2; x < w - 2; x++) {
                for (let y = 2; y < h - 2; y++) {
                    const tile = this.tiles.get(x, y);
                    if (!tile || !tile.block().solid) continue;
                    // Leave outer border walls intact; clear small scattered wall blobs
                    let openNeighbors = 0;
                    if (!this.tiles.get(x + 1, y).block().solid) openNeighbors++;
                    if (!this.tiles.get(x - 1, y).block().solid) openNeighbors++;
                    if (!this.tiles.get(x, y + 1).block().solid) openNeighbors++;
                    if (!this.tiles.get(x, y - 1).block().solid) openNeighbors++;
                    if (openNeighbors >= 3) {
                        tile.setBlock(Blocks.air);
                    }
                }
            }

            // Scatter custom Helios ores
            for (let i = 0; i < customOres.length; i++) {
                const entry = customOres[i];
                if (!entry.block) continue;
                this.ore(entry.block, entry.scale, entry.thresh, 1.0);
            }
        }
    });
}

function createKorvaxGenerator() {
    const customOres = getCustomOreList();
    return extend(ErekirPlanetGenerator, {
        allowLanding(sector) {
            return canLaunchToHelios();
        },
        allowAcceleratorLanding(sector) {
            return canLaunchToHelios();
        },
        getColor(position) {
            return Color.valueOf("7a2117").lerp(
                Color.valueOf("e8742a"),
                Mathf.clamp(this.rawHeight(position))
            );
        },
        generate() {
            this.super$generate();

            // Guarantee zero water and ensure fiery red-orange slag pools
            const w = this.tiles.width;
            const h = this.tiles.height;
            for (let x = 0; x < w; x++) {
                for (let y = 0; y < h; y++) {
                    const tile = this.tiles.get(x, y);
                    if (!tile) continue;
                    const floor = tile.floor();
                    if (floor === Blocks.water || floor === Blocks.deepwater ||
                        floor === Blocks.taintedWater || floor === Blocks.deepTaintedWater ||
                        floor === Blocks.arkyciteFloor) {
                        tile.setFloor(Blocks.slag);
                    }
                }
            }

            // Scatter custom Helios ores (excluding pure water-dependent setups)
            for (let i = 0; i < customOres.length; i++) {
                const entry = customOres[i];
                if (!entry.block) continue;
                this.ore(entry.block, entry.scale, entry.thresh, 1.0);
            }
        }
    });
}


function createBarrenMoonGenerator() {
    // Vespera & Cinder: dark, relatively flat stone terrain, NO ores and NO pools.
    return extend(SerpuloPlanetGenerator, {
        allowLanding(sector) {
            return canLaunchToHelios();
        },
        allowAcceleratorLanding(sector) {
            return canLaunchToHelios();
        },
        rawHeight(position) {
            const h = this.super$rawHeight(position);
            return Mathf.clamp(0.42 + (h - 0.5) * 0.25);
        },
        getColor(position) {
            return Color.valueOf("2b3036").lerp(
                Color.valueOf("5c636e"),
                Mathf.clamp(this.rawHeight(position))
            );
        },
        generate() {
            this.super$generate();

            const w = this.tiles.width;
            const h = this.tiles.height;
            for (let x = 0; x < w; x++) {
                for (let y = 0; y < h; y++) {
                    const tile = this.tiles.get(x, y);
                    if (!tile) continue;

                    // Replace all floors (including water/slag/oil/mud pools) with dark stone
                    const n = Math.sin(x * 0.14) * Math.cos(y * 0.14);
                    tile.setFloor(n > 0.35 ? Blocks.basalt : Blocks.stone);

                    // Strip ALL ores
                    tile.setOverlay(Blocks.air);

                    // Flatten interior wall spikes while keeping outer border walls
                    if (x >= 2 && x < w - 2 && y >= 2 && y < h - 2 && tile.block().solid) {
                        let openN = 0;
                        if (!this.tiles.get(x + 1, y).block().solid) openN++;
                        if (!this.tiles.get(x - 1, y).block().solid) openN++;
                        if (!this.tiles.get(x, y + 1).block().solid) openN++;
                        if (!this.tiles.get(x, y - 1).block().solid) openN++;
                        if (openN >= 2) {
                            tile.setBlock(Blocks.air);
                        } else {
                            tile.setBlock(Blocks.stoneWall);
                        }
                    }
                }
            }
        }
    });
}

function createNereidGenerator() {
    // Nereid: dark, relatively flat stone terrain with NO pools, some ice/snow patches, and some ores.
    const nereidOres = [
        { block: Vars.content.block(MOD_PREFIX + "ore-aluminum"), scale: 25.5, thresh: 0.89 },
        { block: Vars.content.block(MOD_PREFIX + "ore-zinc"),     scale: 25.5, thresh: 0.90 },
        { block: Vars.content.block(MOD_PREFIX + "ore-tin"),      scale: 25.5, thresh: 0.90 },
        { block: Vars.content.block(MOD_PREFIX + "ore-gold"),     scale: 26.5, thresh: 0.92 }
    ];

    return extend(SerpuloPlanetGenerator, {
        allowLanding(sector) {
            return canLaunchToHelios();
        },
        allowAcceleratorLanding(sector) {
            return canLaunchToHelios();
        },
        rawHeight(position) {
            const h = this.super$rawHeight(position);
            return Mathf.clamp(0.42 + (h - 0.5) * 0.28);
        },
        getColor(position) {
            return Color.valueOf("363d47").lerp(
                Color.valueOf("e8eff7"),
                Mathf.clamp(this.rawHeight(position))
            );
        },
        generate() {
            this.super$generate();

            const w = this.tiles.width;
            const h = this.tiles.height;
            for (let x = 0; x < w; x++) {
                for (let y = 0; y < h; y++) {
                    const tile = this.tiles.get(x, y);
                    if (!tile) continue;

                    // Dark stone base with smooth white ice/snow patches (no liquid pools)
                    const patch = Math.sin(x * 0.09 + 1.1) * Math.cos(y * 0.09 - 0.7)
                                + 0.35 * Math.sin((x + y) * 0.16);
                    if (patch > 0.65) {
                        tile.setFloor(Blocks.ice);
                    } else if (patch > 0.38) {
                        tile.setFloor(Blocks.snow);
                    } else {
                        tile.setFloor(patch < -0.3 ? Blocks.basalt : Blocks.stone);
                    }

                    // Clear vanilla ores first so only controlled Nereid ores appear
                    tile.setOverlay(Blocks.air);

                    // Flatten interior wall spikes
                    if (x >= 2 && x < w - 2 && y >= 2 && y < h - 2 && tile.block().solid) {
                        let openN = 0;
                        if (!this.tiles.get(x + 1, y).block().solid) openN++;
                        if (!this.tiles.get(x - 1, y).block().solid) openN++;
                        if (!this.tiles.get(x, y + 1).block().solid) openN++;
                        if (!this.tiles.get(x, y - 1).block().solid) openN++;
                        if (openN >= 2) {
                            tile.setBlock(Blocks.air);
                        } else {
                            tile.setBlock(patch > 0.38 ? Blocks.snowWall : Blocks.stoneWall);
                        }
                    }
                }
            }

            // Scatter sparse Nereid ores
            for (let i = 0; i < nereidOres.length; i++) {
                const entry = nereidOres[i];
                if (!entry.block) continue;
                this.ore(entry.block, entry.scale, entry.thresh, 1.0);
            }
        }
    });
}


// ---------------------------------------------------------------------------
// Inter-Sector Payload Launch Pad & Payload Landing Pad
//   - Payload Launch Pad (3x3): consumes Fuel (0.2/tick) + Power (3.5/tick) to
//     launch loaded unit/block payloads into the cross-sector payload queue.
//   - Payload Landing Pad (3x3): consumes Cryofluid (0.2/tick) to cool and
//     receive queued payloads from other sectors, outputting along its facing side.
// ---------------------------------------------------------------------------
const PAYLOAD_LAUNCH_TICKS = 120; // 2.0s launch/landing charge
const PAYLOAD_QUEUE_KEY = MOD_PREFIX + "payload-queue";

function loadPayloadQueue() {
    try {
        const raw = Core.settings.getString(PAYLOAD_QUEUE_KEY, "[]");
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function savePayloadQueue(queue) {
    try {
        Core.settings.put(PAYLOAD_QUEUE_KEY, JSON.stringify(queue));
    } catch (ignored) {}
}

function enqueueLaunchedPayload(payload) {
    if (!payload) return;
    const queue = loadPayloadQueue();
    if (payload instanceof UnitPayload && payload.unit) {
        queue.push({ kind: "unit", name: payload.unit.type.name });
        savePayloadQueue(queue);
    } else if (payload instanceof BuildPayload && payload.build) {
        queue.push({ kind: "block", name: payload.build.block.name });
        savePayloadQueue(queue);
    }
}

function dequeueArrivedPayload(team) {
    const queue = loadPayloadQueue();
    if (queue.length === 0) return null;
    const entry = queue.shift();
    savePayloadQueue(queue);

    if (entry.kind === "unit") {
        const ut = Vars.content.unit(entry.name);
        if (ut) {
            const u = ut.create(team);
            return new UnitPayload(u);
        }
    } else if (entry.kind === "block") {
        const blk = Vars.content.block(entry.name);
        if (blk) {
            return new BuildPayload(blk, team);
        }
    }
    return null;
}

// Octagonal 7x7 footprint offsets around a 3x3 center block:
// Any tile with |dx|+|dy| <= 4 is occupied (37 tiles total; 3 tiles wide on each edge).
// The 28 outer 1x1 tiles become invisible linked `pad-part` blocks; 12 corner tiles stay empty.
const PAD_EDGE_OFFSETS = [];
for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) continue; // covered by center 3x3
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
            PAD_EDGE_OFFSETS.push([dx, dy]);
        }
    }
}

function canPlaceOctagonalPad(tile, team) {
    if (!tile) return false;
    for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
        const t = Vars.world.tile(tile.x + PAD_EDGE_OFFSETS[i][0], tile.y + PAD_EDGE_OFFSETS[i][1]);
        if (!t || !Build.validPlace(hitboxBlock, team, t.x, t.y, 0)) {
            return false;
        }
    }
    return true;
}

function drawOctagonalPadGhost(x, y, valid) {
    Draw.color(valid ? Color.valueOf("00ffff") : Pal.remove, 0.35);
    for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
        const tx = (x + PAD_EDGE_OFFSETS[i][0]) * Vars.tilesize;
        const ty = (y + PAD_EDGE_OFFSETS[i][1]) * Vars.tilesize;
        Fill.square(tx, ty, Vars.tilesize * 0.46);
    }
    Draw.reset();
}

const payloadLaunchPad = extend(Block, "payload-launch-pad", {
    size: 3,
    health: 520,
    solid: true,
    update: true,
    hasPower: true,
    hasLiquids: true,
    liquidCapacity: 40,
    acceptsPayload: true,
    category: Category.units,
    requirements: ItemStack.with(
        Items.titanium, 150,
        Items.silicon, 120,
        Items.metaglass, 80,
        Items.plastanium, 60
    ),
    canPlaceOn(tile, team, rotation) {
        return canPlaceOctagonalPad(tile, team);
    },
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        drawOctagonalPadGhost(x, y, valid);
    }
});
payloadLaunchPad.consumePower(3.5);

payloadLaunchPad.buildType = () => extend(Building, {
    heldPayload: null,
    launchProgress: 0,
    removing: false,
    partsSpawned: false,

    placeEdgeParts() {
        if (this.partsSpawned) return;
        this.partsSpawned = true;
        const cPos = this.pos();
        for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
            const t = Vars.world.tile(this.tileX() + PAD_EDGE_OFFSETS[i][0], this.tileY() + PAD_EDGE_OFFSETS[i][1]);
            if (t && t.block() === Blocks.air) {
                t.setBlock(hitboxBlock, this.team, 0);
                if (t.build) {
                    t.build.centerPos = cPos;
                    t.build.health = this.health;
                }
            } else if (t && t.build && t.build.block === hitboxBlock) {
                t.build.centerPos = cPos;
            }
        }
    },

    removeEdgeParts() {
        this.removing = true;
        for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
            const t = Vars.world.tile(this.tileX() + PAD_EDGE_OFFSETS[i][0], this.tileY() + PAD_EDGE_OFFSETS[i][1]);
            if (t && t.build && t.build.block === hitboxBlock && t.build.centerPos === this.pos()) {
                t.build.removing = true;
                t.remove();
            }
        }
    },

    placed() {
        this.super$placed();
        this.placeEdgeParts();
    },

    onDestroyed() {
        this.super$onDestroyed();
        this.removeEdgeParts();
    },

    onRemoved() {
        this.super$onRemoved();
        this.removeEdgeParts();
    },

    acceptLiquid(source, liquid) {
        const fuel = Vars.content.liquid(MOD_PREFIX + "fuel");
        return fuel && liquid === fuel && this.liquids.get(liquid) < payloadLaunchPad.liquidCapacity;
    },

    acceptPayload(source, payload) {
        return this.heldPayload === null && payload != null;
    },

    handlePayload(source, payload) {
        this.heldPayload = payload;
        this.heldPayload.set(this.x, this.y, 0);
        this.launchProgress = 0;
    },

    updateTile() {
        if (!this.partsSpawned) this.placeEdgeParts();
        if (!this.heldPayload) {
            this.launchProgress = 0;
            return;
        }
        this.heldPayload.set(this.x, this.y, this.heldPayload.rotation());

        const fuel = Vars.content.liquid(MOD_PREFIX + "fuel");
        const hasPower = this.power && this.power.status > 0.1;
        const hasFuel = fuel && this.liquids.get(fuel) >= 0.2;

        if (hasPower && hasFuel) {
            const dt = Time.delta;
            this.liquids.remove(fuel, 0.2 * dt);
            this.launchProgress += dt * this.power.status;

            if (this.launchProgress >= PAYLOAD_LAUNCH_TICKS) {
                enqueueLaunchedPayload(this.heldPayload);
                Fx.launchPod.at(this.x, this.y);
                this.heldPayload = null;
                this.launchProgress = 0;
            }
        }
    },

    draw() {
        const fullSize = 7 * Vars.tilesize;
        Draw.rect(payloadLaunchPad.region, this.x, this.y, fullSize, fullSize);
        if (this.heldPayload) {
            this.heldPayload.draw();
        }
        if (this.launchProgress > 0) {
            const frac = Math.min(1, this.launchProgress / PAYLOAD_LAUNCH_TICKS);
            Draw.color(Color.valueOf("f59e0b"), 0.75);
            Lines.stroke(2.0);
            Lines.arc(this.x, this.y, 18, frac);
            Draw.reset();
        }
    },

    write(write) {
        this.super$write(write);
        write.bool(this.partsSpawned);
    },

    read(read, revision) {
        this.super$read(read, revision);
        this.partsSpawned = read.bool();
    }
});

const payloadLandingPad = extend(Block, "payload-landing-pad", {
    size: 3,
    health: 520,
    solid: true,
    update: true,
    rotate: true,
    hasPower: false,
    hasLiquids: true,
    liquidCapacity: 40,
    outputsPayload: true,
    category: Category.units,
    requirements: ItemStack.with(
        Items.titanium, 150,
        Items.silicon, 120,
        Items.metaglass, 80,
        Items.plastanium, 60
    ),
    canPlaceOn(tile, team, rotation) {
        return canPlaceOctagonalPad(tile, team);
    },
    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        drawOctagonalPadGhost(x, y, valid);
    }
});

payloadLandingPad.buildType = () => extend(Building, {
    heldPayload: null,
    landProgress: 0,
    removing: false,
    partsSpawned: false,

    placeEdgeParts() {
        if (this.partsSpawned) return;
        this.partsSpawned = true;
        const cPos = this.pos();
        for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
            const t = Vars.world.tile(this.tileX() + PAD_EDGE_OFFSETS[i][0], this.tileY() + PAD_EDGE_OFFSETS[i][1]);
            if (t && t.block() === Blocks.air) {
                t.setBlock(hitboxBlock, this.team, 0);
                if (t.build) {
                    t.build.centerPos = cPos;
                    t.build.health = this.health;
                }
            } else if (t && t.build && t.build.block === hitboxBlock) {
                t.build.centerPos = cPos;
            }
        }
    },

    removeEdgeParts() {
        this.removing = true;
        for (let i = 0; i < PAD_EDGE_OFFSETS.length; i++) {
            const t = Vars.world.tile(this.tileX() + PAD_EDGE_OFFSETS[i][0], this.tileY() + PAD_EDGE_OFFSETS[i][1]);
            if (t && t.build && t.build.block === hitboxBlock && t.build.centerPos === this.pos()) {
                t.build.removing = true;
                t.remove();
            }
        }
    },

    placed() {
        this.super$placed();
        this.placeEdgeParts();
    },

    onDestroyed() {
        this.super$onDestroyed();
        this.removeEdgeParts();
    },

    onRemoved() {
        this.super$onRemoved();
        this.removeEdgeParts();
    },

    acceptLiquid(source, liquid) {
        return liquid === Liquids.cryofluid &&
            this.liquids.get(liquid) < payloadLandingPad.liquidCapacity;
    },

    getPayload() {
        return this.heldPayload;
    },

    takePayload() {
        const p = this.heldPayload;
        this.heldPayload = null;
        return p;
    },

    updateTile() {
        if (!this.partsSpawned) this.placeEdgeParts();
        const dt = Time.delta;

        // If holding a landed payload, push it out the facing side of the 7x7 pad
        if (this.heldPayload) {
            const ox = this.x + Angles.trnsx(this.rotation * 90, 3.5 * Vars.tilesize + 4);
            const oy = this.y + Angles.trnsy(this.rotation * 90, 3.5 * Vars.tilesize + 4);
            const front = Vars.world.buildWorld(ox, oy);
            if (front && front !== this && front.team === this.team && front.acceptPayload(this, this.heldPayload)) {
                front.handlePayload(this, this.heldPayload);
                this.heldPayload = null;
            } else if (this.heldPayload instanceof UnitPayload && this.heldPayload.unit) {
                const unit = this.heldPayload.unit;
                unit.set(ox, oy);
                unit.rotation = this.rotation * 90;
                unit.add();
                this.heldPayload = null;
            }
            return;
        }

        // Cool down with Cryofluid and receive the next queued payload
        const hasCryo = this.liquids.get(Liquids.cryofluid) >= 0.2;
        if (hasCryo && loadPayloadQueue().length > 0) {
            this.liquids.remove(Liquids.cryofluid, 0.2 * dt);
            this.landProgress += dt;
            if (this.landProgress >= PAYLOAD_LAUNCH_TICKS) {
                const arrived = dequeueArrivedPayload(this.team);
                if (arrived) {
                    arrived.set(this.x, this.y, this.rotation * 90);
                    this.heldPayload = arrived;
                    Fx.unitLand.at(this.x, this.y);
                }
                this.landProgress = 0;
            }
        } else if (this.landProgress > 0) {
            this.landProgress = Math.max(0, this.landProgress - dt * 0.5);
        }
    },

    draw() {
        const fullSize = 7 * Vars.tilesize;
        Draw.rect(payloadLandingPad.region, this.x, this.y, fullSize, fullSize);
        if (this.heldPayload) {
            this.heldPayload.draw();
        }
        if (this.landProgress > 0) {
            const frac = Math.min(1, this.landProgress / PAYLOAD_LAUNCH_TICKS);
            Draw.color(Color.valueOf("6ce5ff"), 0.75);
            Lines.stroke(2.0);
            Lines.arc(this.x, this.y, 18, frac);
            Draw.reset();
        }
    },

    write(write) {
        this.super$write(write);
        write.bool(this.partsSpawned);
    },

    read(read, revision) {
        this.super$read(read, revision);
        this.partsSpawned = read.bool();
    }
});


// ---------------------------------------------------------------------------
// Defense Block: Spiked Wall (2x2 conductive wall)
//   - Large Thorium Wall base (3200 HP, 24 thorium) + 10 bronze + 10 titanium
//   - Conducts power; uses 50 power per poke (200/s = 3.333/tick buffered)
//   - Every 0.25s (15 ticks), pokes spikes dealing 25 damage to touching enemies
// ---------------------------------------------------------------------------
const SPIKE_INTERVAL_TICKS = 15; // 0.25s at 60 ticks/sec
const SPIKE_DAMAGE = 25;
const SPIKE_POWER_PER_POKE = 50; // 50 power * 4 pokes/sec = 200/s

const spikedWall = extend(Wall, "spiked-wall", {
    size: 2,
    health: 3200, // Same as vanilla Large Thorium Wall
    solid: true,
    update: true,
    hasPower: true,
    consumesPower: true,
    conductivePower: true,
    category: Category.defense,
    requirements: ItemStack.with(
        Items.thorium, 24,
        Items.titanium, 10
    )
});
// 50 power per 0.25s poke = 200 power/sec (3.3333/tick)
spikedWall.consumePowerBuffered(SPIKE_POWER_PER_POKE);

spikedWall.buildType = () => extend(Wall.WallBuild, spikedWall, {
    spikeTimer: 0,
    spikeFlash: 0,

    updateTile() {
        const dt = Time.delta;
        this.spikeTimer += dt;
        if (this.spikeFlash > 0) {
            this.spikeFlash = Math.max(0, this.spikeFlash - dt);
        }

        if (this.spikeTimer >= SPIKE_INTERVAL_TICKS) {
            // Check buffered power (>= 50 energy available for this poke)
            const hasEnergy = this.power && (this.power.status >= 0.99);
            if (hasEnergy) {
                this.spikeTimer = 0;
                this.spikeFlash = 7; // brief visual poke animation

                // Drain buffered charge for this poke
                if (this.power.graph) {
                    this.power.graph.useBatteries(SPIKE_POWER_PER_POKE);
                }
                this.power.status = 0;

                // Damage every enemy unit touching the 2x2 wall
                const reach = this.block.size * Vars.tilesize * 0.5 + 8;
                Units.nearbyEnemies(this.team, this.x - reach, this.y - reach, reach * 2, reach * 2, u => {
                    if (!u || u.dead) return;
                    const halfWall = this.block.size * Vars.tilesize * 0.5;
                    const hitPad = (u.hitSize || 8) * 0.5 + 4;
                    if (Math.abs(u.x - this.x) <= halfWall + hitPad &&
                        Math.abs(u.y - this.y) <= halfWall + hitPad) {
                        u.damage(SPIKE_DAMAGE);
                    }
                });
            }
        }
    },

    draw() {
        this.super$draw();
        if (this.spikeFlash > 0) {
            const extendLen = (this.spikeFlash / 7) * 6;
            const half = this.block.size * Vars.tilesize * 0.5;
            Draw.color(Color.valueOf("e0fbff"));
            Lines.stroke(1.4);
            for (let side = 0; side < 4; side++) {
                const ang = side * 90;
                for (let o = -4; o <= 4; o += 4) {
                    const bx = this.x + Angles.trnsx(ang, half) + Angles.trnsx(ang + 90, o);
                    const by = this.y + Angles.trnsy(ang, half) + Angles.trnsy(ang + 90, o);
                    const tx = bx + Angles.trnsx(ang, extendLen);
                    const ty = by + Angles.trnsy(ang, extendLen);
                    Lines.line(bx, by, tx, ty);
                }
            }
            Draw.reset();
        }
    }
});

Events.on(ContentInitEvent, () => {
    // Assign custom planet generators (all gate landing on "Mindustrial Revolution")
    thalassa.generator = createThalassaGenerator();
    aurelia.generator = createAureliaGenerator();
    korvax.generator = createKorvaxGenerator();
    cinder.generator = createBarrenMoonGenerator();
    vespera.generator = createBarrenMoonGenerator();
    nereid.generator = createNereidGenerator();

    attachSharedSerpuloTree(sharedTechBodies);

    // Ensure Erekir tungsten is visible on Helios planets in v8 UI
    if (Items.tungsten && Items.tungsten.shownPlanets) {
        sharedTechBodies.forEach(body => Items.tungsten.shownPlanets.add(body));
    }
    initVaultRanges();
    // Re-apply after all mods have loaded so third-party Serpulo mods stay hidden from Helios
    if (mindustrialRevNode) {
        attachVanillaLeafObjectives(mindustrialRevNode);
    }
    applyHeliosVisibilityFilters(sharedTechBodies);
    syncAcceleratorLaunchCandidates();
});

Events.on(ClientLoadEvent, () => {
    applyCustomHeliosOrbits();
    // Copy the Interplanetary Accelerator icon after atlas packing finishes
    if (Blocks.interplanetaryAccelerator && Blocks.interplanetaryAccelerator.uiIcon) {
        mindustrialRevolution.uiIcon = Blocks.interplanetaryAccelerator.uiIcon;
        mindustrialRevolution.fullIcon = Blocks.interplanetaryAccelerator.fullIcon;
    }

    // Reuse Erekir's exact tungsten ore texture on our ore-tungsten block
    const modOreTungsten = Vars.content.block(MOD_PREFIX + "ore-tungsten");
    if (modOreTungsten && Blocks.oreTungsten) {
        modOreTungsten.region = Blocks.oreTungsten.region;
        modOreTungsten.uiIcon = Blocks.oreTungsten.uiIcon;
        modOreTungsten.fullIcon = Blocks.oreTungsten.fullIcon;
        if (Blocks.oreTungsten.variantRegions) {
            modOreTungsten.variantRegions = Blocks.oreTungsten.variantRegions;
        }
    }
    syncAcceleratorLaunchCandidates();
});

Events.on(ResearchEvent, e => {
    if (e.content === mindustrialRevolution) {
        syncAcceleratorLaunchCandidates();
    }
});

let lastVisitedPlanet = null;

Events.on(WorldLoadEvent, () => {
    logisticsDirty = true;
    syncAcceleratorLaunchCandidates();

    const currentPlanet = Vars.state.getPlanet();
    if (isHeliosBody(currentPlanet)) {
        applyHeliosTeams(Vars.state.rules);
        // Move the local player to Cryo when entering a Helios sector/map
        if (Vars.player != null && Vars.player.team() !== cryo) {
            Vars.player.team(cryo);
        }
        // If SerpuloPlanetGenerator spawned a fresh player core as Sharded on turn 1
        // with no Cryo core present, reassign that starting core & units to Cryo.
        if (Vars.state.isCampaign() && Vars.state.wave <= 1 && Vars.state.tick < 10) {
            if (cryo.cores().isEmpty() && !Team.sharded.cores().isEmpty()) {
                Team.sharded.cores().copy().each(core => {
                    core.changeTeam(cryo);
                });
                Groups.unit.each(u => {
                    if (u.team === Team.sharded) u.team = cryo;
                });
            }

            // Only force 1k copper / 1k lead when launching from Serpulo -> Aurelia.
            // Launches from Aurelia Sector A -> Sector B keep their normal loadout.
            if (currentPlanet === aurelia) {
                const curSector = Vars.state.getSector();
                const hasOtherAureliaBase = aurelia.sectors.contains(
                    s => s !== curSector && s.hasBase()
                );
                const launchedFromSerpulo = lastVisitedPlanet === Planets.serpulo;
                if (launchedFromSerpulo || !hasOtherAureliaBase) {
                    cryo.cores().each(core => {
                        core.items.clear();
                        core.items.set(Items.copper, 1000);
                        core.items.set(Items.lead, 1000);
                    });
                }
            }
        }
    }

    if (currentPlanet != null) {
        lastVisitedPlanet = currentPlanet;
    }
});

Events.on(BlockBuildEndEvent, () => {
    vaultNetworkDirty = true;
    logisticsDirty = true;
});

Events.on(BlockDestroyEvent, () => {
    vaultNetworkDirty = true;
    logisticsDirty = true;
});

Events.on(WorldLoadEvent, () => {
    vaultNetworkDirty = true;
});

Events.run(Trigger.update, () => {
    if (Vars.state.isGame()) {
        if (vaultNetworkDirty) {
            vaultNetworkDirty = false;
            recomputeVaultNetworks();
        }
        if (logisticsDirty) {
            logisticsDirty = false;
            rebuildLogisticsNetworks();
        }
        routeIncomingFluidsToCoreNetworks();
        updateAeroLogistics();
        updateDryIceCooling();
    }
});

// ---------------------------------------------------------------------------
// Dry Ice Solid Coolant (3x Cryofluid cooling for adjacent Turrets, Reactors,
// and Plasma Chambers). Consumes 1 Dry Ice every 180 ticks (3s) from any
// adjacent storage/conveyor block.
// ---------------------------------------------------------------------------
const dryIceCoolTimerByPos = {};

function tryConsumeAdjacentDryIce(build, dryIce) {
    if (!build || !build.proximity) return false;
    for (let i = 0; i < build.proximity.size; i++) {
        const other = build.proximity.get(i);
        if (!other || other.team !== build.team || !other.items) continue;
        if (other.items.get(dryIce) >= 1) {
            other.items.remove(dryIce, 1);
            return true;
        }
    }
    return false;
}

function updateDryIceCooling() {
    const dryIce = Vars.content.item(MOD_PREFIX + "dry-ice");
    if (!dryIce) return;

    const dt = Time.delta;
    Groups.build.each(build => {
        if (!build || !build.added) return;
        const isTurret = build instanceof Turret.TurretBuild;
        const isReactor = build instanceof NuclearReactor.NuclearReactorBuild;
        if (!isTurret && !isReactor) return;

        const pos = build.pos();
        let timer = dryIceCoolTimerByPos[pos] || 0;
        if (timer <= 0) {
            if (tryConsumeAdjacentDryIce(build, dryIce)) {
                timer = 180;
            }
        }
        if (timer > 0) {
            timer -= dt;
            dryIceCoolTimerByPos[pos] = timer;

            if (isTurret) {
                // Cryofluid has heatCapacity 0.9; 3x Cryofluid = 2.7 * coolantMultiplier
                const mult = build.block && build.block.coolantMultiplier ? build.block.coolantMultiplier : 1;
                if (build.reloadCounter !== undefined && build.block && build.reloadCounter < build.block.reload) {
                    build.reloadCounter += 2.7 * mult * dt;
                }
            } else if (isReactor) {
                // Cool reactor heat 3x faster than Cryofluid
                if (build.heat !== undefined && build.heat > 0) {
                    build.heat = Math.max(0, build.heat - 3 * 0.008 * dt);
                }
            }

            if (Mathf.chance(0.05)) {
                Fx.freezing.at(build.x + Mathf.range(6), build.y + Mathf.range(6));
            }
        } else {
            delete dryIceCoolTimerByPos[pos];
        }
    });
}

Events.on(ConfigEvent, () => {
    logisticsDirty = true;
});


// ---------------------------------------------------------------------------
// Merged from Ultraheated Mod: Plasma, Plasma Chamber, Plasma Drill, Plasma Boiler
// ---------------------------------------------------------------------------
function initUltraheatedContent() {
    const chamber = Vars.content.block(MOD_PREFIX + "plasma-chamber");
    const drill = Vars.content.block(MOD_PREFIX + "plasma-drill");
    const boiler = Vars.content.block(MOD_PREFIX + "plasma-boiler");
    const plasma = Vars.content.liquid(MOD_PREFIX + "plasma");

    if (plasma == null) return;

    const setLiquidBarSingle = (block, liquid) => {
        if (block == null || liquid == null) return;
        block.removeBar("liquid");
        block.removeBar("liquid-" + liquid.name);
        block.removeBar(liquid.name);

        block.addBar("liquid-" + liquid.name, entity =>
            new Bar(
                () => liquid.localizedName,
                () => liquid.color,
                () => entity.liquids == null ? 0 : entity.liquids.get(liquid) / block.liquidCapacity
            )
        );
    };

    // 1. Plasma Chamber: single liquid bars + cryofluid-loss overheat & 10-tile (80-unit) fire radius
    if (chamber != null) {
        setLiquidBarSingle(chamber, Liquids.slag);
        setLiquidBarSingle(chamber, Liquids.cryofluid);
        setLiquidBarSingle(chamber, plasma);

        chamber.buildType = () => extend(GenericCrafter.GenericCrafterBuild, chamber, {
            heat: 0,
            dryIceTimer: 0,
            updateTile() {
                this.super$updateTile();

                const dryIce = Vars.content.item(MOD_PREFIX + "dry-ice");
                if (dryIce && this.dryIceTimer <= 0 && tryConsumeAdjacentDryIce(this, dryIce)) {
                    this.dryIceTimer = 180;
                }
                const hasDryIce = this.dryIceTimer > 0;
                if (hasDryIce) {
                    this.dryIceTimer -= Time.delta;
                }

                const hasFuel = this.power != null && this.power.status > 0.1 &&
                                this.items.get(Items.pyratite) > 0 &&
                                this.liquids.get(Liquids.slag) > 0.5;
                const hasCoolant = hasDryIce || this.liquids.get(Liquids.cryofluid) > 0.5;

                if (hasFuel && !hasCoolant) {
                    this.heat += Time.delta / 180;
                    if (Mathf.chance(0.25)) {
                        Fx.fire.at(this.x + Mathf.range(10), this.y + Mathf.range(10));
                    }
                    if (this.heat >= 1) {
                        Damage.damage(this.team, this.x, this.y, 80, 300);
                        for (let i = 0; i < 45; i++) {
                            const angle = Mathf.random(360);
                            const dist = Mathf.random(80);
                            const fx = this.x + Angles.trnsx(angle, dist);
                            const fy = this.y + Angles.trnsy(angle, dist);
                            const tile = Vars.world.tileWorld(fx, fy);
                            if (tile != null) Fires.create(tile);
                        }
                        Fx.reactorExplosion.at(this.x, this.y);
                        this.kill();
                    }
                } else {
                    const coolRate = hasDryIce ? (3 * Time.delta / 120) : (Time.delta / 120);
                    this.heat = Math.max(0, this.heat - coolRate);
                }
            }
        });
    }

    // 2. 5x5 Plasma Drill: single liquid bars + outer cryo ring & inner plasma window
    if (drill != null) {
        setLiquidBarSingle(drill, plasma);
        setLiquidBarSingle(drill, Liquids.cryofluid);

        drill.buildType = () => extend(Drill.DrillBuild, drill, {
            draw() {
                const bottomRegion = Core.atlas.find(MOD_PREFIX + "plasma-drill-bottom");
                const cryoMask = Core.atlas.find(MOD_PREFIX + "plasma-drill-cryo-mask");
                const plasmaMask = Core.atlas.find(MOD_PREFIX + "plasma-drill-plasma-mask");
                const topRegion = Core.atlas.find(MOD_PREFIX + "plasma-drill-top");

                if (bottomRegion && bottomRegion.found()) {
                    Draw.rect(bottomRegion, this.x, this.y);
                }

                const cryoAlpha = this.liquids.get(Liquids.cryofluid) / drill.liquidCapacity;
                if (cryoAlpha > 0.01 && cryoMask && cryoMask.found()) {
                    Draw.color(Liquids.cryofluid.color, cryoAlpha);
                    Draw.rect(cryoMask, this.x, this.y);
                }

                const plasmaAlpha = this.liquids.get(plasma) / drill.liquidCapacity;
                if (plasmaAlpha > 0.01 && plasmaMask && plasmaMask.found()) {
                    Draw.color(plasma.color, Math.min(1, plasmaAlpha * (0.6 + 0.4 * this.warmup)));
                    Draw.rect(plasmaMask, this.x, this.y);
                }
                Draw.reset();

                Draw.rect(drill.region, this.x, this.y);
                Draw.rect(drill.rotatorRegion, this.x, this.y, this.timeDrilled * drill.rotateSpeed);

                if (topRegion && topRegion.found()) {
                    Draw.rect(topRegion, this.x, this.y);
                }
            }
        });
    }

    // 3. 3x3 Plasma Boiler: single Plasma and Water bars
    if (boiler != null) {
        setLiquidBarSingle(boiler, plasma);
        setLiquidBarSingle(boiler, Liquids.water);
    }
}

// 4. Plasma conduit damage (skips plated conduits, bridges/phase conduits, tanks, and containers)
Events.run(Trigger.update, () => {
    if (!Vars.state.isGame()) return;
    const plasma = Vars.content.liquid(MOD_PREFIX + "plasma");
    if (plasma == null) return;

    if (Math.floor(Time.time) % 15 !== 0) return;

    const isProtectedConduit = block => {
        if (block == null) return true;
        const name = block.name.toLowerCase();

        if (name.includes("plated")) return true;
        if (name.includes("bridge") || name.includes("phase")) return true;
        if (block instanceof LiquidRouter || block instanceof StorageBlock || block instanceof CoreBlock) {
            return true;
        }
        if (typeof LiquidContainer !== "undefined" && block instanceof LiquidContainer) {
            return true;
        }
        return false;
    };

    Vars.indexer.eachBlock(null, 0, 0, 999999, b => true, build => {
        if (build == null || build.block == null || build.liquids == null) return;
        if (build.liquids.get(plasma) <= 0.05) return;

        const radius = 24;
        Vars.indexer.eachBlock(build.team, build.x, build.y, radius, other => {
            if (other == null || other === build || other.block == null) return false;
            if (!(other.block instanceof Conduit)) return false;
            if (isProtectedConduit(other.block)) return false;
            return true;
        }, target => {
            target.damage(2.5);
            if (Mathf.chance(0.2)) {
                Fx.smeltsmoke.at(target.x, target.y);
            }
        });
    });
});

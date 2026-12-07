// Declarative atlas of all 6 Mediterranean scenes (40 interactive hotspots, walk polygons, depth scale, 4 NPCs).

const hs = (id, name, verb, kind, rect, stand, pin, extra = {}) => ({
  id, name, verb, kind, rect, stand, pin, ...extra,
});

const rect = (x, y, w, h) => ({ x, y, w, h });
const pt = (x, y, facing = 1) => ({ x, y, facing });

export const SCENES = {
  courtyard: {
    id: 'courtyard',
    title: 'The Tile Courtyard — Morning Sun',
    shortName: 'Courtyard',
    spawn: pt(428, 486, 1),
    walkPoly: [pt(112, 428), pt(1168, 428), pt(1218, 506), pt(64, 506)],
    scaleBand: { minY: 426, maxY: 508, minScale: 0.88, maxScale: 1.04 },
    npcs: [{ id: 'mateo', x: 922, y: 460, facing: -1, visibleWhen: (s) => !s.flags.stampCollected }],
    hotspots: [
      hs('kilnHatch', 'Vaulted Kiln Arch', 'ENTER', 'exit', rect(70, 214, 156, 218), pt(198, 456, -1), pt(148, 256), {
        targetScene: 'kiln', arrival: pt(236, 468, 1),
      }),
      hs('glazeLedger', 'Glaze Ledger Stand', 'EXAMINE', 'object', rect(248, 314, 108, 124), pt(348, 456, -1), pt(302, 326)),
      hs('cisternHatch', 'Rainwater Cistern Steps', 'DESCEND', 'exit', rect(384, 384, 122, 64), pt(446, 474, -1), pt(444, 396), {
        targetScene: 'cistern', arrival: pt(208, 468, 1),
      }),
      hs('fountainGrate', 'Fountain Cistern Grate', 'EXAMINE', 'object', rect(526, 246, 224, 184), pt(638, 458, 1), pt(638, 350)),
      hs('crackedAmphora', 'Cracked Amphora Crate', 'EXAMINE', 'object', rect(756, 342, 114, 114), pt(728, 470, 1), pt(812, 356)),
      hs('mateo', 'Master Mateo', 'TALK TO', 'npc', rect(874, 294, 98, 174), pt(810, 472, 1), pt(922, 302), {
        activeWhen: (s) => !s.flags.stampCollected,
      }),
      hs('conservatoryArch', 'Dye Conservatory', 'ENTER', 'exit', rect(1024, 196, 186, 244), pt(1054, 460, 1), pt(1118, 256), {
        targetScene: 'conservatory', arrival: pt(196, 468, 1),
      }),
    ],
  },

  conservatory: {
    id: 'conservatory',
    title: 'Botanical Dye Conservatory — Emerald Glasshouse',
    shortName: 'Conservatory',
    spawn: pt(210, 472, 1),
    walkPoly: [pt(118, 432), pt(1152, 432), pt(1202, 506), pt(76, 506)],
    scaleBand: { minY: 430, maxY: 508, minScale: 0.88, maxScale: 1.04 },
    npcs: [{ id: 'pilar', x: 874, y: 456, facing: -1, visibleWhen: (s) => !s.flags.stampCollected }],
    hotspots: [
      hs('courtyardDoor', 'Tile Courtyard', 'ENTER', 'exit', rect(46, 210, 124, 230), pt(162, 466, -1), pt(108, 256), {
        targetScene: 'courtyard', arrival: pt(988, 468, -1),
      }),
      hs('indigoVat', 'Steaming Indigo Vat', 'EXAMINE', 'object', rect(248, 298, 166, 146), pt(356, 464, -1), pt(332, 320)),
      hs('pigmentPress', 'Brass Pigment Press', 'EXAMINE', 'object', rect(478, 250, 158, 194), pt(556, 466, 1), pt(558, 280)),
      hs('ledgerFolio', 'Torn Ledger Folio', 'EXAMINE', 'object', rect(668, 318, 128, 112), pt(710, 466, 1), pt(734, 342)),
      hs('pilar', 'Doña Pilar', 'TALK TO', 'npc', rect(826, 286, 96, 180), pt(760, 468, 1), pt(874, 298), {
        activeWhen: (s) => !s.flags.stampCollected,
      }),
      hs('scriptoriumArch', 'Glaze Scriptorium', 'ENTER', 'exit', rect(996, 164, 148, 196), pt(1026, 452, 1), pt(1068, 214), {
        targetScene: 'scriptorium', arrival: pt(196, 466, 1),
      }),
      hs('kilnStairs', 'Kiln Chamber Stairs', 'DESCEND', 'exit', rect(1054, 364, 168, 116), pt(1094, 478, 1), pt(1138, 392), {
        targetScene: 'kiln', arrival: pt(1028, 470, -1),
      }),
    ],
  },

  scriptorium: {
    id: 'scriptorium',
    title: 'The Glaze Scriptorium — Cobalt Cipher & Sun-Shutters',
    shortName: 'Scriptorium',
    spawn: pt(204, 468, 1),
    walkPoly: [pt(118, 430), pt(1156, 430), pt(1204, 504), pt(74, 504)],
    scaleBand: { minY: 428, maxY: 506, minScale: 0.88, maxScale: 1.04 },
    npcs: [{ id: 'lucia', x: 896, y: 458, facing: -1, visibleWhen: (s) => !s.flags.stampCollected }],
    hotspots: [
      hs('conservatoryDoor', 'Dye Conservatory', 'RETURN', 'exit', rect(48, 206, 124, 232), pt(164, 466, -1), pt(110, 254), {
        targetScene: 'conservatory', arrival: pt(988, 456, -1),
      }),
      hs('rakingWindow', 'Sun-Shutter Louver', 'ADJUST', 'object', rect(240, 128, 174, 196), pt(326, 456, -1), pt(326, 210)),
      hs('cipherDesk', 'Cobalt Cipher Ledger', 'EXAMINE', 'object', rect(458, 294, 196, 142), pt(554, 466, 1), pt(556, 326)),
      hs('solventShelf', 'Saffron Solvent Cabinet', 'EXAMINE', 'object', rect(684, 232, 134, 196), pt(744, 462, 1), pt(750, 274)),
      hs('lucia', 'Guild Notary Lucia', 'TALK TO', 'npc', rect(846, 286, 100, 180), pt(792, 468, 1), pt(896, 298), {
        activeWhen: (s) => !s.flags.stampCollected,
      }),
      hs('loggiaStairs', 'Bell-Tower Loggia', 'ASCEND', 'exit', rect(1042, 194, 168, 244), pt(1062, 460, 1), pt(1124, 250), {
        targetScene: 'loggia', arrival: pt(246, 462, 1),
      }),
    ],
  },

  cistern: {
    id: 'cistern',
    title: 'The Rainwater Cistern — Turquoise Aqueduct Vault',
    shortName: 'Cistern',
    spawn: pt(208, 468, 1),
    walkPoly: [pt(116, 434), pt(1148, 434), pt(1196, 506), pt(78, 506)],
    scaleBand: { minY: 432, maxY: 508, minScale: 0.88, maxScale: 1.04 },
    npcs: [{ id: 'tomas', x: 874, y: 460, facing: -1, visibleWhen: (s) => !s.flags.stampCollected }],
    hotspots: [
      hs('courtyardSteps', 'Courtyard Steps', 'ASCEND', 'exit', rect(52, 200, 126, 238), pt(168, 468, -1), pt(114, 252), {
        targetScene: 'courtyard', arrival: pt(454, 476, 1),
      }),
      hs('aqueductFrieze', 'Aqueduct Relief Frieze', 'EXAMINE', 'object', rect(216, 188, 196, 128), pt(312, 456, -1), pt(314, 240)),
      hs('sluiceValves', 'Brass Sluice Valves', 'TURN', 'object', rect(438, 236, 178, 178), pt(524, 462, 1), pt(526, 276)),
      hs('runoffBasin', 'Turquoise Runoff Basin', 'INSPECT', 'object', rect(634, 336, 186, 102), pt(716, 468, 1), pt(726, 366)),
      hs('tomas', 'Apprentice Tomás', 'TALK TO', 'npc', rect(826, 294, 96, 174), pt(766, 470, 1), pt(874, 304), {
        activeWhen: (s) => !s.flags.stampCollected,
      }),
      hs('kilnDrain', 'Kiln Flue Conduit', 'ENTER', 'exit', rect(1056, 224, 152, 214), pt(1068, 466, 1), pt(1132, 266), {
        targetScene: 'kiln', arrival: pt(980, 476, -1),
      }),
    ],
  },

  kiln: {
    id: 'kiln',
    title: 'The Vaulted Kiln Chamber — Hearth & Brass Flue',
    shortName: 'Kiln Chamber',
    spawn: pt(252, 472, 1),
    walkPoly: [pt(132, 438), pt(1138, 438), pt(1188, 506), pt(86, 506)],
    scaleBand: { minY: 434, maxY: 508, minScale: 0.9, maxScale: 1.04 },
    npcs: [],
    hotspots: [
      hs('courtyardExit', 'Courtyard Arch', 'RETURN', 'exit', rect(48, 210, 122, 230), pt(168, 468, -1), pt(108, 252), {
        targetScene: 'courtyard', arrival: pt(238, 468, 1),
      }),
      hs('amphoraRack', 'Stacked Glazed Amphorae', 'EXAMINE', 'object', rect(206, 254, 162, 184), pt(306, 468, -1), pt(286, 282)),
      hs('firingDial', 'Firing Temperature Dial', 'TURN', 'object', rect(434, 222, 126, 140), pt(492, 464, 1), pt(496, 248)),
      hs('ashTrough', 'Charred Ash Trough', 'EXAMINE', 'object', rect(566, 368, 124, 72), pt(624, 474, 1), pt(626, 386)),
      hs('damperWheel', 'Soot-Stained Damper Wheel', 'EXAMINE', 'object', rect(696, 240, 124, 142), pt(752, 466, 1), pt(758, 266)),
      hs('hiddenRecess', 'Brick Flue Recess', 'INSPECT', 'object', rect(842, 256, 126, 132), pt(886, 466, 1), pt(904, 282)),
      hs('conservatoryUp', 'Conservatory Stairs', 'ASCEND', 'exit', rect(1068, 214, 146, 230), pt(1088, 468, 1), pt(1138, 262), {
        targetScene: 'conservatory', arrival: pt(1020, 472, -1),
      }),
    ],
  },

  loggia: {
    id: 'loggia',
    title: 'The Bell-Tower Loggia — Sunset Tribunal',
    shortName: 'Bell-Tower Loggia',
    spawn: pt(280, 462, 1),
    walkPoly: [pt(130, 422), pt(1130, 422), pt(1174, 496), pt(90, 496)],
    scaleBand: { minY: 420, maxY: 498, minScale: 0.88, maxScale: 1.02 },
    npcs: [
      { id: 'tomas', x: 752, y: 444, facing: -1, visibleWhen: (s) => s.flags.stampCollected },
      { id: 'mateo', x: 864, y: 458, facing: -1, visibleWhen: (s) => s.flags.stampCollected },
      { id: 'pilar', x: 980, y: 448, facing: -1, visibleWhen: (s) => s.flags.stampCollected },
      { id: 'lucia', x: 1094, y: 460, facing: -1, visibleWhen: (s) => s.flags.stampCollected },
    ],
    hotspots: [
      hs('scriptoriumDown', 'Glaze Scriptorium', 'DESCEND', 'exit', rect(52, 218, 122, 224), pt(162, 458, -1), pt(112, 256), {
        targetScene: 'scriptorium', arrival: pt(1018, 462, -1),
      }),
      hs('bronzeBell', 'Guild Vespers Bell', 'EXAMINE', 'object', rect(248, 116, 114, 126), pt(306, 452, -1), pt(304, 168)),
      hs('sunMosaic', 'Sun-Tile Mosaic', 'EXAMINE', 'object', rect(468, 204, 224, 204), pt(546, 458, 1), pt(580, 236)),
      hs('tomasLoggia', 'Apprentice Tomás', 'CONFRONT', 'npc', rect(706, 286, 92, 166), pt(644, 456, 1), pt(752, 296), {
        activeWhen: (s) => s.flags.stampCollected,
      }),
      hs('mateoLoggia', 'Master Mateo', 'CONFRONT', 'npc', rect(816, 286, 96, 176), pt(676, 460, 1), pt(864, 296), {
        activeWhen: (s) => s.flags.stampCollected,
      }),
      hs('pilarLoggia', 'Doña Pilar', 'CONFRONT', 'npc', rect(932, 282, 94, 174), pt(706, 458, 1), pt(980, 292), {
        activeWhen: (s) => s.flags.stampCollected,
      }),
      hs('luciaLoggia', 'Guild Notary Lucia', 'CONFRONT', 'npc', rect(1046, 282, 96, 180), pt(726, 462, 1), pt(1094, 292), {
        activeWhen: (s) => s.flags.stampCollected,
      }),
    ],
  },
};

export function getActiveHotspots(sceneId, state) {
  const scene = SCENES[sceneId];
  return scene ? scene.hotspots.filter((h) => !h.activeWhen || h.activeWhen(state)) : [];
}

export function getVisibleNpcs(sceneId, state) {
  const scene = SCENES[sceneId];
  return scene ? scene.npcs.filter((n) => !n.visibleWhen || n.visibleWhen(state)) : [];
}

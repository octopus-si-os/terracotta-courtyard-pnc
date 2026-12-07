// Story-driven puzzle, item-on-item crafting, sluice pressure, kiln dial, and interaction resolver.

import { addClue, addItem, ITEM_DEFS, setDialogue } from './storyState.js';
import {
  buildLoggiaConfrontation,
  getLuciaScriptoriumDialogue,
  getMateoCourtyardDialogue,
  getPilarConservatoryDialogue,
  getTomasCisternDialogue,
  resolveConfrontationChoice,
} from './npcMemory.js';

const say = (st, text, speaker = 'ines') => setDialogue(st, [{ speaker, text }]);
const talk = (st, sfx, playSfx, res) => {
  playSfx(sfx);
  setDialogue(st, res.lines, res.choices ?? null);
};

export function combineInventoryItems(state, itemA, itemB, playSfx) {
  const pair = [itemA, itemB].sort().join('+');
  if (pair === 'saffronOil+waxSeal') {
    if (addItem(state, 'sealRubbing')) {
      playSfx('chime');
      say(state, 'The Saffron Solvent lifts Pilar’s raw indigo clean off the wax! Underneath sits Apprentice Tomás’s crescent notch—and a watermark matching the Scriptorium cipher ledger!');
    } else {
      playSfx('paper');
      say(state, 'I already stripped the dye to make the Decoded Seal.');
    }
    return true;
  }
  if (pair === 'folio+loupe') {
    playSfx('paper');
    say(state, 'Under 10x magnification, Pilar’s folio margin has pinhole dots: "Open the Scriptorium sun-shutter, lay the washed seal on the cobalt ledger, then balance the cistern valves."');
    return true;
  }
  if (pair === 'loupe+shard') {
    playSfx('clink');
    say(state, 'Through my Brass Loupe, unmelted chalk flecks glitter inside the 840°C craze-line. Crushing this Glaze Shard in Pilar’s Brass Pigment Press will prove it beyond doubt.');
    return true;
  }
  return false;
}

export function resolveHotspotInteraction(state, hotspot, selectedItemId, callbacks) {
  const { enterScene, playSfx, openKilnDial, openSluicePanel, onStateChanged } = callbacks;

  if (hotspot.kind === 'exit' && !selectedItemId) {
    playSfx('step');
    enterScene(hotspot.targetScene, hotspot.arrival);
    return;
  }
  if (selectedItemId) {
    const handled = resolveItemOnHotspot(state, hotspot, selectedItemId, callbacks);
    state.selectedItemId = null;
    onStateChanged();
    if (handled) return;
  }

  switch (hotspot.id) {
    case 'crackedAmphora':
      state.flags.inspectedAmphora = true;
      if (addItem(state, 'shard')) {
        addClue(state, 'crack840');
        playSfx('clink');
        say(state, 'Spiderweb crazing across the cobalt shoulder! I lifted a loose Glaze Shard—this vessel was pulled near 840°C, nowhere near Mateo’s claimed 1120°C.');
      } else {
        say(state, 'The festival amphora sits cracked in straw. Its shard belongs in the Conservatory’s Brass Pigment Press.');
      }
      break;
    case 'glazeLedger':
      state.flags.inspectedLedgerStand = true;
      playSfx('paper');
      say(state, 'Mateo’s firing receipt, freshly blotted: "Royal Cobalt Amphora — Fired 1120°C, sealed with Sun-Rosette Stamp before noon." Yet the crimson wax ribbon is torn clean off.');
      break;
    case 'fountainGrate':
      playSfx('water');
      say(state, state.inventory.includes('waxSeal')
        ? 'Clear turquoise runoff now. Someone rinsed raw blue dye down this grate in a hurry.'
        : 'Beneath the turquoise runoff, a crimson wax disc glints wedged inside the iron grate. My Brass Loupe can hook it cleanly without dropping it into the cistern.');
      break;
    case 'mateo':
      talk(state, 'voiceMateo', playSfx, getMateoCourtyardDialogue(state));
      break;
    case 'indigoVat':
      playSfx('water');
      say(state, 'Warm saffron-indigo steep swirled with powdered limestone chalk. Rich enough to fool a hurried clerk—until noon heat dries it brittle.');
      break;
    case 'pigmentPress':
      playSfx('clink');
      say(state, state.flags.testedTemper
        ? 'The brass screw holds crushed blue chalk powder—unmistakable proof of a cold-dyed amphora.'
        : 'Doña Pilar’s Brass Pigment Press. Use the Glaze Shard here to test whether the blue coat is fired glass or cold dye.');
      break;
    case 'ledgerFolio':
      state.flags.inspectedFolio = true;
      playSfx('paper');
      if (addItem(state, 'folio')) {
        say(state, 'Pilar’s torn firing folio: "Valsola cobalt vitrifies strictly at 1120°C. Cipher reads only under raking sun in the Scriptorium; bronze stamp moved to kiln flue — D.P."');
      } else {
        say(state, 'Only ink rings remain on the bench. My Ledger Folio already names 1120°C and the Scriptorium cipher.');
      }
      break;
    case 'pilar':
      talk(state, 'voicePilar', playSfx, getPilarConservatoryDialogue(state));
      break;
    case 'rakingWindow':
      state.flags.shutterOpen = !state.flags.shutterOpen;
      playSfx('dial');
      say(state, state.flags.shutterOpen
        ? 'The cedar louver clicks wide! A sharp golden shaft of raking sunlight slices directly across the Cobalt Cipher Ledger.'
        : 'I tilted the cedar louver shut, softening the Scriptorium back into shade.');
      break;
    case 'solventShelf':
      playSfx('clink');
      if (addItem(state, 'saffronOil')) {
        say(state, 'A stoppered vial of Saffron Solvent—Pilar’s citrus dye-stripper! Combine it with the indigo-stained Wax Seal in my satchel to expose what hides underneath.');
      } else {
        say(state, 'Rows of cobalt mineral jars and gum arabic. I already have the Saffron Solvent vial.');
      }
      break;
    case 'cipherDesk':
      playSfx('paper');
      if (state.flags.cipherDecoded) {
        say(state, 'Under raking light, the aligned cipher reads clear: "Dawn cart broke true amphora — drain Cistern at SUN:HIGH · WAVE:LOW · CLAY:MID for dropped flue pin."');
      } else if (!state.flags.shutterOpen) {
        say(state, 'A dense cobalt-ink guild ledger with blind-embossed wax lines. Flat shade hides the watermark—open the Sun-Shutter Louver first to cast raking light across the page.');
      } else {
        say(state, 'The raking sunbeam reveals faint notched grid-marks! Lay a cleaned Decoded Seal across the ledger to read the cipher.');
      }
      break;
    case 'lucia':
      talk(state, 'voiceLucia', playSfx, getLuciaScriptoriumDialogue(state));
      break;
    case 'aqueductFrieze':
      state.flags.inspectedFrieze = true;
      playSfx('clink');
      say(state, 'Carved tile relief over the aqueduct arches: a blazing SUN crowning the high crest, a calm WAVE running low, and a potter’s CLAY jar balanced mid-stream (HIGH · LOW · MID).');
      break;
    case 'sluiceValves':
      playSfx('dial');
      openSluicePanel();
      say(state, state.flags.cisternDrained
        ? 'The three brass valves sit locked at HIGH · LOW · MID, keeping the turquoise runoff basin drained.'
        : 'Three brass aqueduct pressure wheels: SUN, WAVE, and CLAY. Match the carved relief and Scriptorium cipher to drain the runoff basin.');
      break;
    case 'runoffBasin':
      if (!state.flags.cisternDrained) {
        playSfx('water');
        say(state, 'Deep turquoise rainwater swirling with blue dye-silt. Something bronze glints on the tiled floor beneath—too deep to reach until the Brass Sluice Valves drain the basin.');
      } else if (addItem(state, 'flueKey')) {
        addClue(state, 'cisternDrain');
        playSfx('chime');
        say(state, 'With the turquoise basin drained, I retrieved the notched Bronze Flue Pin! Tomás dropped this here—it belongs in the Kiln’s Soot-Stained Damper Wheel.');
      } else {
        playSfx('water');
        say(state, 'Only damp azulejo tiles left at the bottom of the drained basin.');
      }
      break;
    case 'tomas':
      talk(state, 'voiceTomas', playSfx, getTomasCisternDialogue(state));
      break;
    case 'amphoraRack':
      playSfx('clink');
      say(state, 'Tap Mateo’s older vessels and they ring like bronze bells—true 1120°C glassed cobalt. The courtyard substitute sounded dull as wet plaster.');
      break;
    case 'ashTrough':
      state.flags.inspectedAsh = true;
      playSfx('paper');
      say(state, 'Half-burned poplar slats and splintered blue glaze sherds swept hastily under the hearth—the real dawn amphora shattered before noon!');
      break;
    case 'damperWheel':
      state.flags.inspectedDamper = true;
      playSfx('dial');
      say(state, state.flags.fluePinInserted
        ? 'The Bronze Flue Pin sits snug in the 1120°C damper slot, coupling the brass Firing Temperature Dial straight to the brick recess counterweight.'
        : 'Fresh ash coats the 840°C stop, while the 1120°C brass counterweight socket is empty—its pin is missing! Check the Rainwater Cistern drain.');
      break;
    case 'firingDial':
      playSfx('dial');
      openKilnDial();
      say(state, state.flags.fluePinInserted
        ? 'The counterweight pin is engaged! Set the enamel dial to the true 1120°C cobalt mark and trip the flue latch.'
        : 'Three enamel stops: 840°C Low Slip, 980°C Bisque, and 1120°C Cobalt. Fit the Bronze Flue Pin in the damper wheel to release the counterweight.');
      break;
    case 'hiddenRecess':
      if (!state.flags.recessUnlocked) {
        playSfx('clink');
        say(state, 'A hollow brick recess sealed behind an iron flue catch. Fit the Bronze Flue Pin in the damper wheel and turn the Firing Dial to 1120°C.');
      } else if (!state.flags.stampCollected) {
        state.flags.stampCollected = true;
        addItem(state, 'masterStamp');
        addClue(state, 'flueStamp');
        playSfx('chime');
        say(state, 'The Original Master Stamp—cast bronze with a crisp sun-rosette die! Mateo, Pilar, Tomás, and Notary Lucia are gathering on the Bell-Tower Loggia for Vespers.');
      } else {
        say(state, 'The brick recess is empty; the Master Stamp is safe in my satchel.');
      }
      break;
    case 'sunMosaic':
      state.flags.inspectedMosaic = true;
      playSfx('clink');
      say(state, 'The restored Sun-Tile Mosaic—every cobalt ray vitrified at 1120°C to outlast a century of salt wind. It deserves an honest verdict beside it.');
      break;
    case 'bronzeBell':
      playSfx('chime');
      say(state, 'The Guild Vespers Bell. When its bronze tongue strikes at sunset, Notary Lucia seals Casa Valsola’s fate.');
      break;
    case 'tomasLoggia':
    case 'mateoLoggia':
    case 'pilarLoggia':
    case 'luciaLoggia':
      startLoggiaConfrontation(state, playSfx);
      break;
    default:
      say(state, 'Warm limestone and sunlit clay—nothing else concealed here.');
  }
  onStateChanged();
}

function resolveItemOnHotspot(state, hotspot, itemId, callbacks) {
  const { playSfx } = callbacks;

  if (itemId === 'loupe' && hotspot.id === 'fountainGrate') {
    if (addItem(state, 'waxSeal')) {
      addClue(state, 'cisternSeal');
      playSfx('chime');
      say(state, 'Got it! Through my Brass Loupe I hooked a cracked Wax Seal from the grate—stamped with a sun-rosette and smeared thick with raw saffron-indigo dye.');
    } else {
      say(state, 'Only clear fountain water left behind the grate.');
    }
    return true;
  }
  if (itemId === 'loupe' && hotspot.id === 'crackedAmphora') {
    state.flags.inspectedAmphora = true;
    addItem(state, 'shard');
    addClue(state, 'crack840');
    playSfx('clink');
    say(state, 'At 10x magnification it is unmistakable: unmelted chalk grains inside an 840°C craze-crack. I kept a Glaze Shard for the Brass Pigment Press.');
    return true;
  }
  if (itemId === 'shard' && hotspot.id === 'pigmentPress') {
    if (!state.flags.testedTemper) {
      state.flags.testedTemper = true;
      addClue(state, 'temperMatch');
      playSfx('chime');
      say(state, 'The Brass Pigment Press crushes the Glaze Shard into soft cobalt-indigo powder—identical to Pilar’s vat! True 1120°C glass would have scored the brass.');
    } else {
      say(state, 'Already verified: cold indigo-chalk slip over an 840°C clay body.');
    }
    return true;
  }
  if ((itemId === 'sealRubbing' || itemId === 'loupe') && hotspot.id === 'cipherDesk') {
    if (!state.flags.shutterOpen) {
      playSfx('paper');
      say(state, 'Too dim to align the watermark—open the Sun-Shutter Louver first to cast raking sunlight across the ledger.');
      return true;
    }
    if (!state.inventory.includes('sealRubbing')) {
      playSfx('paper');
      say(state, 'The raking light catches blind-embossed lines, but I need the dye-stripped Decoded Seal (Saffron Solvent + Wax Seal) to key the cipher.');
      return true;
    }
    if (!state.flags.cipherDecoded) {
      state.flags.cipherDecoded = true;
      state.memory.luciaSawCipher = true;
      addClue(state, 'scriptoriumCipher');
      playSfx('chime');
      setDialogue(state, [
        { speaker: 'ines', text: 'The Decoded Seal locks into the raking-light grid! Hidden ink emerges: "Dawn cart broke true vessel; Tomás dropped flue pin in Cistern — drain at SUN:HIGH · WAVE:LOW · CLAY:MID."' },
        { speaker: 'lucia', text: 'A raking-light cipher right in front of my desk! I have recorded every word in my Guild scroll, Doña Ines.' },
      ]);
      return true;
    }
    say(state, 'Cipher decoded: drain the Rainwater Cistern at HIGH · LOW · MID.');
    return true;
  }
  if (itemId === 'flueKey' && (hotspot.id === 'damperWheel' || hotspot.id === 'firingDial')) {
    if (!state.flags.fluePinInserted) {
      state.flags.fluePinInserted = true;
      playSfx('chime');
      say(state, 'Clunk! The Bronze Flue Pin locks cleanly into the damper counterweight socket. Now turn the Firing Temperature Dial to 1120°C and test the latch!');
    } else {
      say(state, 'The Bronze Flue Pin is already seated in the damper wheel.');
    }
    return true;
  }
  if ((itemId === 'waxSeal' || itemId === 'sealRubbing') && hotspot.id === 'mateo') {
    state.memory.mateoShownSeal = true;
    playSfx('voiceMateo');
    say(state, 'Where did you—the cistern grate?! Put that away before Notary Lucia sees! That indigo smear is Pilar’s dye, not kiln soot.', 'mateo');
    return true;
  }
  if ((itemId === 'waxSeal' || itemId === 'sealRubbing') && hotspot.id === 'pilar') {
    state.memory.pilarNoticedIndigo = true;
    playSfx('voicePilar');
    say(state, 'So the broken seal washed into the fountain grate. Wash my indigo off with Scriptorium Saffron Solvent if you want the full name stamped beneath.', 'pilar');
    return true;
  }
  if (itemId === 'sealRubbing' && hotspot.id === 'tomas') {
    state.memory.tomasShownNotch = true;
    playSfx('voiceTomas');
    say(state, 'My crescent notch—you stripped the indigo clean off! Please, Doña Ines, I only hid the pin after the dawn cart broke because I couldn’t bear seeing Master Mateo lose his kiln.', 'tomas');
    return true;
  }
  if ((itemId === 'shard' || itemId === 'sealRubbing' || itemId === 'folio') && hotspot.id === 'lucia') {
    state.memory.luciaShownProof = true;
    playSfx('voiceLucia');
    say(state, `Logged in the Guild register: ${ITEM_DEFS[itemId].name}. Bring the cast-bronze Master Stamp itself to the Bell-Tower Loggia and I will hear your verdict.`, 'lucia');
    return true;
  }
  if (itemId === 'masterStamp' && (hotspot.id.endsWith('Loggia') || hotspot.id === 'sunMosaic')) {
    startLoggiaConfrontation(state, playSfx);
    return true;
  }

  const item = ITEM_DEFS[itemId];
  say(state, `My ${item ? item.name : 'item'} does not belong on ${hotspot.name}. Follow the physical clues instead.`);
  return true;
}

export function testSluiceValves(state, playSfx) {
  const [sun, wave, clay] = state.flags.sluiceValves;
  playSfx('water');
  if (sun === 'HIGH' && wave === 'LOW' && clay === 'MID') {
    state.flags.cisternDrained = true;
    playSfx('chime');
    say(state, 'Whoosh! With SUN:HIGH, WAVE:LOW, and CLAY:MID, the turquoise aqueduct sluice drains cleanly—exposing a gleaming Bronze Flue Pin at the bottom of the basin!');
    return true;
  }
  say(state, `Pressure stalls at ${sun} · ${wave} · ${clay}. Check the Aqueduct Relief Frieze and Scriptorium cipher: blazing SUN high, calm WAVE low, balanced CLAY mid-stream.`);
  return false;
}

export function testKilnTemperature(state, temp, playSfx) {
  state.flags.kilnTemp = temp;
  playSfx('dial');
  if (temp !== 1120) {
    say(state, temp === 840
      ? '840°C is the low shortcut Mateo used on the cracked amphora. The brass flue catch stays locked.'
      : '980°C only warms raw bisque clay—not hot enough to vitrify Valsola cobalt or trip the counterweight.');
    return false;
  }
  if (!state.flags.fluePinInserted) {
    say(state, '1120°C aligns the brass dial, but the counterweight chain hangs slack! Fit the missing Bronze Flue Pin from the Rainwater Cistern into the Damper Wheel first.');
    return false;
  }
  state.flags.recessUnlocked = true;
  playSfx('chime');
  say(state, 'Click! With the Bronze Flue Pin engaged at 1120°C, the counterweight drops and springs open the hidden brick recess—revealing the cast-bronze Master Stamp!');
  return true;
}

export function startLoggiaConfrontation(state, playSfx) {
  if (state.flags.caseClosed) {
    const res = resolveConfrontationChoice(state, state.flags.endingId);
    setDialogue(state, res.lines, res.choices);
    return;
  }
  state.flags.confrontationStarted = true;
  playSfx('voicePilar');
  const conf = buildLoggiaConfrontation(state);
  setDialogue(state, conf.lines, conf.choices);
}

export function applyDialogueChoice(state, choiceId, callbacks) {
  if (choiceId === 'replay_game') {
    callbacks.resetGame();
    return;
  }
  callbacks.playSfx('chime');
  const res = resolveConfrontationChoice(state, choiceId);
  setDialogue(state, res.lines, res.choices);
  callbacks.onStateChanged();
}

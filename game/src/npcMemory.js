// Memory-reactive dialogue trees for Master Mateo, Doña Pilar, Apprentice Tomás, Guild Notary Lucia, and 3-ending Loggia finale.

const dlg = (...pairs) => ({ lines: pairs.map(([speaker, text]) => ({ speaker, text })) });

export function getMateoCourtyardDialogue(state) {
  const m = state.memory;
  if (!m.metMateo) {
    m.metMateo = true;
    m.mateoClaimed1120 = true;
    if (state.flags.inspectedAmphora) {
      m.mateoChallengedCrack = true;
      return dlg(
        ['mateo', 'I saw you eyeing my crate, Doña Ines. Morning sea-mist chilled the plaza—that is why the glaze crazed. My kiln ran a true 1120°C before noon.'],
        ['ines', 'Cobalt vitrified at 1120°C shrugs off sea-mist, Mateo. Only an 840°C shortcut cracks in one morning.'],
      );
    }
    return dlg(
      ['mateo', 'Careful around my fountain tiles, Restorer. The festival amphora was fired at a clean 1120°C before noon—my receipt on the stand swears to it.'],
      ['ines', 'Notary Lucia arrives at sunset. You will not mind if I inspect the crate, the cistern, and your kiln myself.'],
    );
  }
  if (state.clues.has('temperMatch') && !m.mateoChallengedCrack) {
    m.mateoChallengedCrack = true;
    return dlg(
      ['ines', 'Your glaze shard crushed into raw chalk and conservatory indigo in the Pigment Press, Mateo. That never saw 1120°C.'],
      ['mateo', 'Lower your voice before Notary Lucia hears! Check the cistern drain and the kiln flue before you ruin an honest workshop.'],
    );
  }
  if (m.mateoShownSeal) {
    return dlg(['mateo', 'You are still carrying that blue wax seal from my fountain grate, aren’t you? Ask Tomás down in the cistern why the flue pin went missing.']);
  }
  if (state.flags.inspectedAmphora && !m.mateoChallengedCrack) {
    m.mateoChallengedCrack = true;
    return dlg(
      ['ines', 'About your noon 1120°C receipt—your amphora shard shows textbook 840°C crazing.'],
      ['mateo', 'A damp draft in the lower flue, nothing more! Ask Doña Pilar in the Conservatory if you doubt Valsola cobalt.'],
    );
  }
  return dlg(['mateo', m.mateoChallengedCrack
    ? 'You already challenged my 1120°C glaze once, Ines. Go talk to Pilar or Tomás if you want more rumors.'
    : 'Still chasing ghosts in my plaza? Noon firing, 1120°C, and not a shortcut taken.']);
}

export function getPilarConservatoryDialogue(state) {
  const m = state.memory;
  if (!m.metPilar) {
    m.metPilar = true;
    if (m.mateoClaimed1120) {
      m.pilarHeardMateoAlibi = true;
      return dlg(
        ['pilar', 'Let me guess: Master Mateo swore his kiln hit 1120°C and blamed the sea breeze. He forgets I smell sulfur whenever the high flue actually opens.'],
        ['ines', 'You track every firing by scent, Doña Pilar? Then you know that courtyard jar was never vitrified.'],
      );
    }
    return dlg(
      ['pilar', 'Mind the saffron beds, Ines. My conservatory brews pigment for honest clay—not whatever hurried alibi Mateo is defending outside.'],
      ['ines', 'Your Brass Pigment Press and dye ledger look freshly used this morning.'],
    );
  }
  if (state.clues.has('temperMatch') && !m.pilarConfrontedTemper) {
    m.pilarConfrontedTemper = true;
    return dlg(
      ['ines', 'Your Brass Pigment Press matched the amphora shard to your own indigo vat—mixed cold with chalk to fake a fired sheen.'],
      ['pilar', 'Sharp eyes, Restorer. Yes, I mixed the patch-slip! When Tomás’s dawn cart shattered the true vessel, Lucia would have stripped Mateo’s charter by Vespers.'],
    );
  }
  if (state.inventory.includes('folio') && !m.pilarPressedFolio) {
    m.pilarPressedFolio = true;
    return dlg(['pilar', 'I see you took my torn 1120°C folio. Then you know the Scriptorium’s raking sun unlocks the cipher—and my saffron solvent strips indigo off wax.']);
  }
  if (state.inventory.includes('waxSeal') && !m.pilarNoticedIndigo) {
    m.pilarNoticedIndigo = true;
    return dlg(['pilar', 'Hold on—raw saffron-indigo on the wax seal in your satchel! Use the Saffron Solvent in the Scriptorium to wash my dye off and see whose notch lies beneath.']);
  }
  return dlg(['pilar', m.pilarConfrontedTemper
    ? 'Since you already caught my cold-chalk patch in the press, go check the Scriptorium ledger—Lucia is watching every shelf.'
    : m.pilarHeardMateoAlibi
      ? 'As I told you when you brought me Mateo’s sea-mist story: crush his shard in my press and read the Scriptorium ledger.'
      : 'True Valsola cobalt demands 1120°C. Everything colder is merely blue paint waiting to betray its maker.']);
}

export function getTomasCisternDialogue(state) {
  const m = state.memory;
  if (!m.metTomas) {
    m.metTomas = true;
    m.tomasConfessedCart = true;
    return dlg(
      ['tomas', 'Don’t tell Notary Lucia I’m down here, Doña Ines! My axle snapped on the cobbles at dawn and the real 1120°C amphora shattered in pieces.'],
      ['ines', 'So Mateo rushed an 840°C spare and hid the bronze Master Stamp—and something metallic went into that turquoise basin?'],
    );
  }
  if (state.inventory.includes('sealRubbing') && !m.tomasShownNotch) {
    m.tomasShownNotch = true;
    return dlg(
      ['ines', 'I washed Pilar’s indigo off the cistern wax seal. That crescent notch is your apprentice hallmark, Tomás.'],
      ['tomas', 'I was trying to protect Master Mateo! When I panicked at the fountain, the Bronze Flue Pin slipped into the cistern. The three brass valves drain the pool—if you know the relief order.'],
    );
  }
  if (state.flags.cisternDrained && !m.tomasSawDrain) {
    m.tomasSawDrain = true;
    return dlg(['tomas', 'You really balanced the Sun-Wave-Clay valves and pulled my Bronze Flue Pin out of the drain! Slot it into the kiln damper wheel before turning the dial to 1120°C.']);
  }
  return dlg(['tomas', m.tomasShownNotch
    ? 'Now that you caught my crescent notch on the seal, I have nothing left to hide. Drain the basin with the relief order and take the flue pin.'
    : 'I already told you the dawn cart broke the true jar. The ancient aqueduct frieze on that wall shows how the three pressure valves line up.']);
}

export function getLuciaScriptoriumDialogue(state) {
  const m = state.memory;
  if (!m.metLucia) {
    m.metLucia = true;
    m.luciaWarnedSunset = true;
    return dlg(
      ['lucia', 'Doña Ines. I am Notary Lucia of the Ceramics Guild. At Vespers I either seal Casa Valsola’s charter or suspend Mateo’s kiln. Bring me hard proof, not gossip.'],
      ['ines', 'Then keep your ledger open until sunset, Notary. The clay and wax are already talking.'],
    );
  }
  if (state.flags.cipherDecoded && !m.luciaSawCipher) {
    m.luciaSawCipher = true;
    return dlg(['lucia', 'Ingenious—angling the sun-shutter brought out Pilar’s hidden dawn-cart tally and the cistern sluice sequence right under my nose! Finish the kiln audit and meet me on the Loggia.']);
  }
  if (m.luciaShownProof) {
    return dlg(['lucia', 'I noted the physical proof you presented earlier in my notary ledger. Recover the cast-bronze Master Stamp itself, and we settle Casa Valsola on the Bell-Tower Loggia.']);
  }
  return dlg(['lucia', m.luciaSawCipher
    ? 'You decoded the raking-light cipher in front of me—now bring the Bronze Master Stamp up to the Loggia before the Vespers bell rings.'
    : 'Every mark in this Scriptorium answers to daylight. Try adjusting that shutter louver if the ink ledger looks too clean.']);
}

export function buildLoggiaConfrontation(state) {
  const m = state.memory;
  const recalls = [];
  if (m.mateoChallengedCrack) recalls.push('caught Mateo’s 840°C craze cracks in the courtyard');
  if (m.pilarConfrontedTemper) recalls.push('proved my cold-chalk indigo in the Brass Pigment Press');
  if (m.tomasShownNotch) recalls.push('stripped the wax seal to uncover Tomás’s crescent notch');
  else if (m.tomasSawDrain) recalls.push('drained the cistern to pull Tomás’s Bronze Flue Pin');
  if (m.luciaSawCipher) recalls.push('angled the Scriptorium shutter to expose the dawn cart cipher');

  const recallLead = recalls.length > 0
    ? `First you ${recalls.slice(0, 2).join(', then ')}.`
    : 'You pieced together clay, wax, sluice, and cipher before Vespers.';

  return {
    ...dlg(
      ['pilar', `${recallLead} Now you hold the bronze Master Stamp—name our verdict on the Sun-Tile Mosaic, Ines.`],
      ['lucia', m.luciaSawCipher
        ? 'I watched you uncover the Dawn Cart Ledger myself, Ines. Mateo faked the noon receipt, Pilar brewed cold indigo, and Tomás hid the pin. Name the Guild verdict.'
        : 'Master Mateo faked an 840°C vessel, Pilar mixed cold dye, and Apprentice Tomás hid the flue pin after the dawn cart broke. Name the Guild verdict.'],
    ),
    choices: [
      { id: 'truce_refire', label: 'Truce & Refire — Grant Lucia’s 90-minute stay to fire an honest 1120°C amphora.', accent: 'accent-emerald' },
      { id: 'guild_indictment', label: 'Guild Indictment — File Pigment Press & Dial proof with Notary Lucia to sanction the forgery.', accent: 'accent-terracotta' },
      { id: 'apprentice_redemption', label: 'Apprentice Redemption — Present Tomás’s Notched Seal & Dawn Ledger to sponsor his Guild trial.', accent: '' },
    ],
  };
}

export function resolveConfrontationChoice(state, choiceId) {
  state.flags.caseClosed = true;
  state.flags.endingId = choiceId;
  const m = state.memory;
  const replay = [{ id: 'replay_game', label: 'Replay Investigation from Morning Sun', accent: 'accent-emerald' }];

  if (choiceId === 'guild_indictment') {
    const mateoLine = m.mateoChallengedCrack
      ? 'You warned me down by the fountain that 840°C glaze never survives noon.'
      : 'Not even my blotted ledger could outrun your brass loupe.';
    return {
      ...dlg(
        ['mateo', `${mateoLine} File the indictment, Notary Lucia—better an honest fine than a forged Valsola stamp.`],
        ['ines', 'ENDING 2/3 — GUILD INDICTMENT. Lucia sealed the official assay from your Pigment Press and 1120°C audit, fining the shortcut while safeguarding Valsola’s royal charter.'],
      ),
      choices: replay,
    };
  }
  if (choiceId === 'apprentice_redemption') {
    const tomasLine = m.tomasShownNotch
      ? 'When you uncovered my crescent notch on that wax seal, I thought I was finished.'
      : 'You pulled my Bronze Flue Pin from the cistern and still stood up for me.';
    return {
      ...dlg(
        ['tomas', `${tomasLine} Thank you, Doña Ines—I’ll sign the restoration bond and prove my hands at 1120°C!`],
        ['ines', 'ENDING 3/3 — APPRENTICE REDEMPTION. Backed by your Decoded Seal and Scriptorium ledger, Lucia cleared Mateo’s shop and granted Tomás a supervised Guild masterwork trial.'],
      ),
      choices: replay,
    };
  }
  const pilarLine = m.pilarHeardMateoAlibi
    ? 'Even after I mocked Mateo’s sea-mist alibi in the glasshouse, you saved every craft in this courtyard.'
    : 'You hold wax, chalk, sluice pin, and bronze—yet still choose true clay over ruin.';
  return {
    ...dlg(
      ['pilar', `${pilarLine} Stoke the beehive arch, Mateo and Tomás! Notary Lucia grants us until the final bell to hit 1120°C.`],
      ['ines', 'ENDING 1/3 — TRUCE & REFIRE. Before Vespers rang across the bay, a luminous 1120°C cobalt amphora crowned the Loggia mosaic—alibi shattered, craft restored.'],
    ),
    choices: replay,
  };
}

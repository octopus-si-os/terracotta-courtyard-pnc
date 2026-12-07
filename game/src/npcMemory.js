// Witness memory ledger and memory-reactive dialogue trees for Master Mateo, Doña Pilar, and the Loggia finale.

export function getMateoCourtyardDialogue(state) {
  const m = state.memory;
  if (!m.metMateo) {
    m.metMateo = true;
    m.mateoClaimed1120 = true;
    if (state.flags.inspectedAmphora) {
      m.mateoChallengedCrack = true;
      return {
        lines: [
          {
            speaker: 'mateo',
            text: 'I saw you eyeing that crate, Doña Ines. Morning sea-mist chilled the courtyard—that is why the glaze crazed. My kiln ran a true 1120°C before noon.',
          },
          {
            speaker: 'ines',
            text: 'Cobalt vitrified at 1120°C shrugs off sea-mist, Mateo. Only an 840°C pull cracks in one morning.',
          },
        ],
      };
    }
    return {
      lines: [
        {
          speaker: 'mateo',
          text: 'Careful around the fountain tiles, Restorer. The Guild’s festival amphora was fired at a clean 1120°C before noon—my receipt on the stand swears to it.',
        },
        {
          speaker: 'ines',
          text: 'Then you will not mind if I inspect the crate and your kiln chamber myself.',
        },
      ],
    };
  }

  if (state.clues.has('temperMatch') && !m.mateoChallengedCrack) {
    m.mateoChallengedCrack = true;
    return {
      lines: [
        {
          speaker: 'ines',
          text: 'Your glaze shard crushed into raw chalk and conservatory indigo in the Pigment Press, Mateo. That never saw 1120°C.',
        },
        {
          speaker: 'mateo',
          text: 'Keep your voice down! If Pilar finds out you—wait. Go check the kiln flue before you judge a desperate potter.',
        },
      ],
    };
  }

  if (m.mateoShownSeal) {
    return {
      lines: [
        {
          speaker: 'mateo',
          text: 'You still have that blue wax seal from the cistern, don’t you? Look at the kiln’s firing dial—the whole truth is locked in the brick.',
        },
      ],
    };
  }

  if (state.flags.inspectedAmphora && !m.mateoChallengedCrack) {
    m.mateoChallengedCrack = true;
    return {
      lines: [
        {
          speaker: 'ines',
          text: 'About your noon 1120°C claim—the crate shard shows classic 840°C crazing.',
        },
        {
          speaker: 'mateo',
          text: 'A bad draft in the lower flue, nothing more! Ask Doña Pilar in the Conservatory if you doubt my cobalt slip.',
        },
      ],
    };
  }

  return {
    lines: [
      {
        speaker: 'mateo',
        text: 'Still chasing ghosts in my plaza? I told you once: noon firing, 1120°C, and not a shortcut taken.',
      },
    ],
  };
}

export function getPilarConservatoryDialogue(state) {
  const m = state.memory;
  if (!m.metPilar) {
    m.metPilar = true;
    if (m.mateoClaimed1120) {
      m.pilarHeardMateoAlibi = true;
      return {
        lines: [
          {
            speaker: 'pilar',
            text: 'Let me guess: Master Mateo told you his kiln hit 1120°C and blamed the morning breeze. He always forgets I smell sulfur when the high flue actually opens.',
          },
          {
            speaker: 'ines',
            text: 'You remember every firing by scent, Doña Pilar? Then you know that courtyard amphora was never vitrified.',
          },
        ],
      };
    }
    return {
      lines: [
        {
          speaker: 'pilar',
          text: 'Step lightly around the saffron beds, Ines. My conservatory brews pigment for honest clay—not whatever hurried drama Mateo is hiding outside.',
        },
        {
          speaker: 'ines',
          text: 'Your pigment press and dye ledger look freshly used this morning.',
        },
      ],
    };
  }

  if (state.clues.has('temperMatch') && !m.pilarConfrontedTemper) {
    m.pilarConfrontedTemper = true;
    return {
      lines: [
        {
          speaker: 'ines',
          text: 'Your Brass Pigment Press matched the amphora shard to your own indigo vat—mixed cold with chalk to fake a fired sheen.',
        },
        {
          speaker: 'pilar',
          text: 'Sharp eyes, Restorer. Yes, I brewed the patch-slip! When the mule cart shattered his real vessel at dawn, the Guild would have stripped his license by sunset.',
        },
      ],
    };
  }

  if (state.clues.has('folio1120') && !m.pilarPressedFolio) {
    m.pilarPressedFolio = true;
    return {
      lines: [
        {
          speaker: 'pilar',
          text: 'I see you pocketed my torn 1120°C ledger sheet. Then you already know the bronze Master Stamp is missing from my shelf—check the kiln’s firing dial.',
        },
      ],
    };
  }

  if (state.inventory.includes('waxSeal') && !m.pilarNoticedIndigo) {
    m.pilarNoticedIndigo = true;
    return {
      lines: [
        {
          speaker: 'pilar',
          text: 'Hold on—there is raw saffron-indigo on the wax seal in your satchel. Did you fish that out of the courtyard cistern? Mateo swore he burned the cracked seal.',
        },
      ],
    };
  }

  return {
    lines: [
      {
        speaker: 'pilar',
        text: m.pilarHeardMateoAlibi
          ? 'As I told you before, Mateo’s 1120°C alibi never smelled right. Test his shard in my press or read the kiln flue yourself.'
          : 'True Valsola cobalt demands 1120°C. Everything colder is merely blue paint waiting to betray its maker.',
      },
    ],
  };
}

export function buildLoggiaConfrontation(state) {
  const m = state.memory;
  const recallClauses = [];
  if (m.mateoChallengedCrack) {
    recallClauses.push('you caught Mateo’s 840°C crazing in the plaza');
  } else if (m.mateoClaimed1120) {
    recallClauses.push('you heard Mateo swear on his 1120°C receipt');
  }
  if (m.pilarConfrontedTemper) {
    recallClauses.push('crushed my cold-chalk indigo in the press');
  } else if (m.pilarNoticedIndigo) {
    recallClauses.push('fished my indigo wax seal out of the cistern');
  } else if (m.pilarPressedFolio) {
    recallClauses.push('read my torn 1120°C folio');
  }

  const memoryLine = recallClauses.length > 0
    ? `First ${recallClauses.join(', then ')}; now you bring the Master Stamp up to the bell-tower.`
    : 'You bypassed every excuse downstairs and pulled the Master Stamp straight out of the 1120°C flue.';

  const lines = [
    {
      speaker: 'pilar',
      text: `${memoryLine} Lay it on the mosaic plinth, Ines—we owe you the truth before Vespers.`,
    },
    {
      speaker: 'mateo',
      text: 'The mule cart cracked the real amphora at dawn. Pilar mixed cold indigo to buy me a day, and hid the Master Stamp at 1120°C so the Guild could not seize my kiln. What verdict do you write?',
    },
  ];

  const choices = [
    {
      id: 'expose_forgery',
      label: 'Cite the 1120°C dial & Pigment Press proof — log the forgery with the Guild.',
      accent: 'accent-terracotta',
    },
    {
      id: 'truce_refire',
      label: 'Broker a Restorer’s Truce — fire an honest 1120°C amphora before sunset.',
      accent: 'accent-emerald',
    },
    {
      id: 'pilar_ledger',
      label: 'Present Pilar’s Wax Seal & Ledger Folio — clear Mateo’s kiln, audit the archive.',
      accent: '',
    },
  ];

  return { lines, choices };
}

export function resolveConfrontationChoice(state, choiceId) {
  state.flags.caseClosed = true;
  state.flags.endingId = choiceId;
  const m = state.memory;

  if (choiceId === 'expose_forgery') {
    const callback = m.mateoChallengedCrack
      ? 'You warned me down in the plaza that 840°C glaze never survives noon.'
      : 'Even my stamped ledger could not outrun your brass loupe.';
    return {
      lines: [
        {
          speaker: 'mateo',
          text: `${callback} Fair enough, Restorer—file the true assay. Better a suspended kiln than a lying stamp on Valsola clay.`,
        },
        {
          speaker: 'ines',
          text: 'CASE CLOSED — THE HONEST ASSAY. The Guild fined Mateo for the 840°C patch, spared his workshop for his candor, and commissioned a true cobalt firing next spring.',
        },
      ],
      choices: [{ id: 'replay_game', label: 'Replay Investigation from Morning Sun', accent: 'accent-emerald' }],
    };
  }

  if (choiceId === 'pilar_ledger') {
    const callback = m.pilarNoticedIndigo
      ? 'That indigo wax seal from the cistern really was my undoing.'
      : 'My own 1120°C formula sheet—used to seal my own audit.';
    return {
      lines: [
        {
          speaker: 'pilar',
          text: `${callback} Very well, Ines. Put the cold-slip substitution under my archivist seal; Mateo’s apprentices keep their wheels turning.`,
        },
        {
          speaker: 'ines',
          text: 'CASE CLOSED — THE ARCHIVIST’S LEDGER. Doña Pilar signed an official restorer’s disclosure, and the Sun-Tile Mosaic earned full Guild honors with honest provenance.',
        },
      ],
      choices: [{ id: 'replay_game', label: 'Replay Investigation from Morning Sun', accent: 'accent-emerald' }],
    };
  }

  const mutual = m.pilarHeardMateoAlibi
    ? 'Even after I mocked Mateo’s sea-mist alibi, you found a way to save both our crafts.'
    : 'You hold every clue—wax, chalk, and bronze—and still choose real clay over ruin.';
  return {
    lines: [
      {
        speaker: 'pilar',
        text: `${mutual} Light the upper hearth, Mateo! We have ninety minutes until Vespers and a clean 1120°C curve to hit.`,
      },
      {
        speaker: 'ines',
        text: 'CASE CLOSED — THE SUNSET FIRING. By the final bell, a luminous, true-vitrified cobalt amphora crowned the Loggia mosaic—alibi shattered, craft restored.',
      },
    ],
    choices: [{ id: 'replay_game', label: 'Replay Investigation from Morning Sun', accent: 'accent-emerald' }],
  };
}

// Puzzle chain data: items, objectives, progressive hints and the safe code.
// Chain: teapot key -> desk drawer (page + matches) -> lit lamp reveals clock time
// -> clock compartment (gear + padlock key) -> gear+crank assembly wakes the lens
// -> lens projects the safe code -> safe (iron key + fuse) -> fuse restores power
// -> signal levers in chart order retract the bolt -> three locks open -> escape.

export const SAFE_CODE = '2749';
export const CLOCK_TARGET = { hour: 11, minute: 47 };
export const LEVER_ORDER = ['sea', 'lamp', 'danger'];

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Warm from under the teapot.' },
  logPage: { name: 'Logbook Page', blurb: 'Torn out. The ink has faded to ghosts.' },
  matches: { name: 'Matches', blurb: 'A tin of storm matches, still dry.' },
  crank: { name: 'Crank Handle', blurb: 'Found in the keeper\u2019s boot.' },
  gear: { name: 'Brass Gear', blurb: 'It slept inside the clock.' },
  padlockKey: { name: 'Padlock Key', blurb: 'Small, cold, and shaped like a gull.' },
  crankAssembly: { name: 'Crank Assembly', blurb: 'Gear married to crank. It wants a socket.' },
  ironKey: { name: 'Iron Key', blurb: 'Heavy enough to argue with.' },
  fuse: { name: 'Glass Fuse', blurb: 'Intact. The fuse box will be pleased.' },
};

// Stage is derived from progress flags; objective + hints follow it.
export const STAGES = [
  {
    id: 'search',
    objective: 'Search the study — something hides in plain sight.',
    hints: [
      'The keeper hid a key where a thirsty person would look last.',
      'Tea things. Look under the teapot on the desk.',
      'Click the teapot: the brass key sleeps beneath it.',
    ],
  },
  {
    id: 'drawer',
    objective: 'Try the brass key on the desk drawer.',
    hints: [
      'Keys and drawers are old friends.',
      'Select the brass key, then click the desk drawer.',
      'Click the drawer with the brass key in hand.',
    ],
  },
  {
    id: 'lamp',
    objective: 'Read the faded page by warm light.',
    hints: [
      'Faded ink surrenders to a warm flame.',
      'The oil lamp on the desk is unlit. You carry matches.',
      'Select the matches, then click the oil lamp.',
    ],
  },
  {
    id: 'clock',
    objective: 'Set the stopped clock to 11:47.',
    hints: [
      'A stopped clock is a door that only opens at one time.',
      'Click the wall clock and set its hands to the time in the logbook.',
      'Set the clock to 11:47 and wind it.',
    ],
  },
  {
    id: 'assembly',
    objective: 'Marry the gear to a crank handle.',
    hints: [
      'Two inventory items can become one. The boot by the desk is worth a look.',
      'Click the boot for the crank, then click the gear and the crank to combine them.',
      'Combine Brass Gear + Crank Handle in your inventory.',
    ],
  },
  {
    id: 'lens',
    objective: 'Wake the great lens with the assembly.',
    hints: [
      'The pedestal mechanism under the lens has an empty socket.',
      'Select the crank assembly, then click the lens mechanism.',
      'Use the crank assembly on the pedestal mechanism.',
    ],
  },
  {
    id: 'safe',
    objective: 'Find the keypad: code 2 7 4 9.',
    hints: [
      'Four digits, four brass buttons.',
      'The iron safe by the desk has a keypad.',
      'Click the safe and enter 2749.',
    ],
  },
  {
    id: 'fuse',
    objective: 'Put the glass fuse in the fuse box.',
    hints: [
      'No current, no signal levers. The fuse box hangs by the door.',
      'Select the glass fuse, then click the fuse box.',
      'Put the fuse in the fuse box beside the door.',
    ],
  },
  {
    id: 'levers',
    objective: 'Throw the signal levers in the order on the chart.',
    hints: [
      'The framed chart by the door names the order: sea, lamp, danger.',
      'Teal first, then amber, then red.',
      'Click the levers: SEA (teal), LAMP (amber), DANGER (red).',
    ],
  },
  {
    id: 'locks',
    objective: 'Open the remaining locks on the door.',
    hints: [
      'Three locks: padlock, bolt, keyhole. Count which still hold.',
      'The padlock key came from the clock; the iron key came from the safe.',
      'Use the padlock key on the padlock and the iron key on the keyhole.',
    ],
  },
  {
    id: 'escape',
    objective: 'Every lock is open — step out!',
    hints: ['Click the door.', 'Click the door.', 'Click the door.'],
  },
];

export function stageFor(flags) {
  if (flags.escaped) return STAGES[STAGES.length - 1];
  if (flags.boltOpen) return STAGES[9];
  if (flags.powerOn) return STAGES[8];
  if (flags.safeOpen) return STAGES[7];
  if (flags.lensAwake) return STAGES[6];
  if (flags.hasAssembly) return STAGES[5];
  if (flags.clockOpen) return STAGES[4];
  if (flags.lampLit) return STAGES[3];
  if (flags.drawerOpen) return STAGES[2];
  if (flags.hasBrassKey) return STAGES[1];
  return STAGES[0];
}

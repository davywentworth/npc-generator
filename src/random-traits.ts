const PERSONALITY_TRAITS: string[] = [
  "paranoid, always glancing over their shoulder",
  "jovial and quick to laugh, even at bad news",
  "soft-spoken, forces others to lean in to hear",
  "obsessively tidy, rearranges things absentmindedly",
  "blunt to the point of cruelty",
  "performs false modesty while clearly enjoying attention",
  "deeply superstitious, mutters protective words often",
  "speaks only in questions, never direct statements",
  "compulsive liar who believes their own stories",
  "unnervingly calm in every situation",
  "prone to long silences, then sudden bursts of talking",
  "holds grudges for years over minor slights",
  "relentlessly optimistic to an irritating degree",
  "flatters everyone indiscriminately",
  "bitter and nostalgic for a past that probably never existed",
  "fiercely loyal to one person, indifferent to all others",
  "fascinated by death and speaks of it casually",
  "proud of an obscure skill and mentions it constantly",
  "terrified of embarrassment above all else",
  "treats every interaction like a negotiation",
  "genuinely kind in a way that seems suspicious",
  "self-pitying, always the victim in every story",
  "obsessed with status and ranks everyone they meet",
  "impulsive, acts first and regrets loudly afterward",
  "deeply private, deflects personal questions with aggression",
];

const VISUAL_IDENTIFIERS: string[] = [
  "missing the top joint of two fingers on the left hand",
  "wears a tattered red cloak regardless of weather",
  "a large gold tooth, front and center",
  "covered in faded tattoos of serpents and knots",
  "one eye is clouded white; moves as if it still works",
  "extremely tall, stoops through every doorway",
  "always smells faintly of woodsmoke",
  "a long scar running from jawline to collarbone",
  "hair braided with tiny bones and beads",
  "wears mismatched boots, seems unbothered",
  "an iron ring bolted through the left ear",
  "speaks with a nervous habit of touching their neck",
  "ink-stained fingers that never quite come clean",
  "carries a walking stick they don't actually need",
  "a burn scar covering the back of one hand",
  "wears a hood even indoors, even in summer",
  "eyes too far apart, giving an unsettling wide gaze",
  "always chewing on something — a twig, a nail, dried herbs",
  "unusually short, makes up for it in presence",
  "a faded brand mark on the inside of the wrist",
  "long thin fingers that move constantly while talking",
  "skin deeply weathered beyond their apparent age",
  "a small ceramic token on a cord around the neck",
  "walks with a slight limp that disappears when distracted",
  "teeth filed to points — whether by choice or injury is unclear",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomTraits(): string {
  const first = Math.floor(Math.random() * PERSONALITY_TRAITS.length);
  let second = Math.floor(Math.random() * (PERSONALITY_TRAITS.length - 1));
  if (second >= first) second++;
  return `${PERSONALITY_TRAITS[first]}; ${PERSONALITY_TRAITS[second]}`;
}

export function randomVisuals(): string {
  const first = Math.floor(Math.random() * VISUAL_IDENTIFIERS.length);
  let second = Math.floor(Math.random() * (VISUAL_IDENTIFIERS.length - 1));
  if (second >= first) second++;
  return `${VISUAL_IDENTIFIERS[first]}; ${VISUAL_IDENTIFIERS[second]}`;
}

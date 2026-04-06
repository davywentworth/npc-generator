export interface NPC {
  name: string;
  role: string;
  location: string;
  faction: string;
  disposition: string;
  personalityTraits: string;
  visualIdentifiers: string;
}

export type NPCData = Record<string, NPC>;

export interface NpcPluginSettings {
  npcFolder: string;
}

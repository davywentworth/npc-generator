import { ItemView, WorkspaceLeaf } from "obsidian";
import { NPC_NAMES } from "./constants";
import { NPCData } from "./types";
import { NpcEditModal } from "./npc-edit-modal";
import { NpcDetailModal } from "./npc-detail-modal";
import NpcGeneratorPlugin from "./main";

export const VIEW_TYPE_NPC = "npc-list-view";

export class NpcListView extends ItemView {
  private plugin: NpcGeneratorPlugin;

  constructor(leaf: WorkspaceLeaf, plugin: NpcGeneratorPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE_NPC;
  }

  getDisplayText(): string {
    return "NPC Tracker";
  }

  getIcon(): string {
    return "users";
  }

  async onOpen() {
    this.render();
  }

  render() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("npc-list-view");

    contentEl.createEl("h3", { text: "NPCs" });

    const data: NPCData = this.plugin.npcData;
    const list = contentEl.createEl("ul", { cls: "npc-list" });

    for (const name of NPC_NAMES) {
      const npc = data[name];
      const isFilled = !!npc;

      const item = list.createEl("li", {
        cls: `npc-list-item ${isFilled ? "npc-list-item--filled" : "npc-list-item--empty"}`,
      });

      item.createSpan({
        cls: "npc-status-dot",
        attr: { "aria-label": isFilled ? "Details added" : "No details yet" },
      });
      item.createSpan({ text: name, cls: "npc-list-name" });

      item.addEventListener("click", () => this.handleClick(name, isFilled));
    }
  }

  private handleClick(name: string, isFilled: boolean) {
    const data: NPCData = this.plugin.npcData;

    if (isFilled) {
      const npc = data[name];
      new NpcDetailModal(this.app, npc, () => this.openEditModal(name)).open();
    } else {
      this.openEditModal(name);
    }
  }

  private openEditModal(name: string) {
    const data: NPCData = this.plugin.npcData;
    const existing = data[name];
    const isNew = !existing;
    const npc = existing ?? {
      name,
      role: "",
      location: "",
      faction: "",
      disposition: "unknown",
      personalityTraits: "",
      visualIdentifiers: "",
    };

    new NpcEditModal(this.app, npc, isNew, async (saved) => {
      await this.plugin.saveNpcFile(saved);
      this.render();
    }).open();
  }

  async onClose() {
    this.contentEl.empty();
  }
}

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

    // New NPC input
    const newNpcRow = contentEl.createDiv({ cls: "npc-new-row" });
    const nameInput = newNpcRow.createEl("input", {
      type: "text",
      cls: "npc-new-input",
      attr: { placeholder: "New NPC name…" },
    });
    const addBtn = newNpcRow.createEl("button", {
      text: "+",
      cls: "npc-new-btn",
    });

    const submit = () => {
      const name = nameInput.value.trim();
      if (!name) return;
      nameInput.value = "";
      this.openEditModal(name);
    };

    addBtn.addEventListener("click", submit);
    nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
    });

    // Pick random unsaved NPC
    const randomBtn = contentEl.createEl("button", {
      text: "Pick random unsaved",
      cls: "npc-random-btn",
    });
    randomBtn.addEventListener("click", () => {
      const unsaved = [...NPC_NAMES, ...Object.keys(data)].filter(
        (n) => !data[n]
      );
      if (!unsaved.length) return;
      const name = unsaved[Math.floor(Math.random() * unsaved.length)];
      this.openEditModal(name);
    });

    // Build sorted name list: saved first, then unsaved, custom names included
    const data: NPCData = this.plugin.npcData;
    const customNames = Object.keys(data).filter((n) => !NPC_NAMES.includes(n));
    const allNames = [...NPC_NAMES, ...customNames];

    const filled = allNames.filter((n) => !!data[n]);
    const empty = allNames.filter((n) => !data[n]);
    const sorted = [...filled, ...empty];

    const list = contentEl.createEl("ul", { cls: "npc-list" });

    for (const name of sorted) {
      const isFilled = !!data[name];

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
      new NpcDetailModal(
        this.app,
        npc,
        () => this.openEditModal(name),
        async () => {
          await this.plugin.deleteNpcFile(name);
          this.render();
        }
      ).open();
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

import { App, Modal, Setting } from "obsidian";
import { NPC } from "./types";
import { randomTraits, randomVisuals } from "./random-traits";

export class NpcEditModal extends Modal {
  private npc: NPC;
  private onSave: (npc: NPC) => void;

  constructor(app: App, npc: NPC, isNew: boolean, onSave: (npc: NPC) => void) {
    super(app);
    this.onSave = onSave;
    this.npc = {
      ...npc,
      personalityTraits: isNew ? randomTraits() : npc.personalityTraits,
      visualIdentifiers: isNew ? randomVisuals() : npc.visualIdentifiers,
    };
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("npc-edit-modal");

    contentEl.createEl("h2", { text: this.npc.name });

    new Setting(contentEl)
      .setName("Role")
      .addText((text) =>
        text
          .setPlaceholder("Guard, baker, ruffian…")
          .setValue(this.npc.role)
          .onChange((v) => (this.npc.role = v))
      );

    new Setting(contentEl)
      .setName("Location")
      .addText((text) =>
        text
          .setPlaceholder("Where are they usually found?")
          .setValue(this.npc.location)
          .onChange((v) => (this.npc.location = v))
      );

    new Setting(contentEl)
      .setName("Faction")
      .addText((text) =>
        text
          .setPlaceholder("Guild, cult, noble house…")
          .setValue(this.npc.faction)
          .onChange((v) => (this.npc.faction = v))
      );

    new Setting(contentEl)
      .setName("Disposition")
      .addDropdown((drop) =>
        drop
          .addOptions({
            unknown: "Unknown",
            friendly: "Friendly",
            neutral: "Neutral",
            hostile: "Hostile",
          })
          .setValue(this.npc.disposition || "unknown")
          .onChange((v) => (this.npc.disposition = v))
      );

    // Personality traits with shuffle
    const traitsSetting = new Setting(contentEl)
      .setName("Personality Traits")
      .addExtraButton((btn) =>
        btn
          .setIcon("dice")
          .setTooltip("Shuffle")
          .onClick(() => {
            this.npc.personalityTraits = randomTraits();
            traitsArea.value = this.npc.personalityTraits;
          })
      );
    const traitsArea = traitsSetting.controlEl.createEl("textarea", {
      cls: "npc-textarea",
    });
    traitsArea.value = this.npc.personalityTraits;
    traitsArea.addEventListener("input", () => {
      this.npc.personalityTraits = traitsArea.value;
    });

    // Visual identifiers with shuffle
    const visualsSetting = new Setting(contentEl)
      .setName("Visual Identifiers")
      .addExtraButton((btn) =>
        btn
          .setIcon("dice")
          .setTooltip("Shuffle")
          .onClick(() => {
            this.npc.visualIdentifiers = randomVisuals();
            visualsArea.value = this.npc.visualIdentifiers;
          })
      );
    const visualsArea = visualsSetting.controlEl.createEl("textarea", {
      cls: "npc-textarea",
    });
    visualsArea.value = this.npc.visualIdentifiers;
    visualsArea.addEventListener("input", () => {
      this.npc.visualIdentifiers = visualsArea.value;
    });

    new Setting(contentEl)
      .setName("Deceased")
      .addToggle((toggle) =>
        toggle
          .setValue(this.npc.deceased ?? false)
          .onChange((v) => (this.npc.deceased = v))
      );

    new Setting(contentEl).addButton((btn) =>
      btn
        .setButtonText("Save")
        .setCta()
        .onClick(() => {
          this.onSave(this.npc);
          this.close();
        })
    );
  }

  onClose() {
    this.contentEl.empty();
  }
}

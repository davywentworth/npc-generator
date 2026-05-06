import { App, Modal, Setting } from "obsidian";
import { NPC } from "./types";

const DISPOSITION_LABELS: Record<string, string> = {
  friendly: "Friendly",
  neutral: "Neutral",
  hostile: "Hostile",
  unknown: "Unknown",
};

export class NpcDetailModal extends Modal {
  private npc: NPC;
  private onEdit: () => void;
  private onReset: () => void;

  constructor(app: App, npc: NPC, onEdit: () => void, onReset: () => void) {
    super(app);
    this.npc = npc;
    this.onEdit = onEdit;
    this.onReset = onReset;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("npc-detail-modal");

    if (this.npc.deceased) {
      contentEl.createDiv({ text: "DECEASED", cls: "npc-deceased-stamp" });
    }

    contentEl.createEl("h2", { text: this.npc.name });
    if (this.npc.role) {
      contentEl.createEl("p", { text: this.npc.role, cls: "npc-detail-role" });
    }

    const dispositionLabel = DISPOSITION_LABELS[this.npc.disposition] ?? "Unknown";
    const dispositionCls = `npc-disposition npc-disposition--${this.npc.disposition || "unknown"}`;

    const header = contentEl.createDiv({ cls: "npc-detail-header" });
    header.createSpan({ text: dispositionLabel, cls: dispositionCls });

    contentEl.createEl("hr", { cls: "npc-detail-divider" });

    this.addField(contentEl, "Location", this.npc.location);
    this.addField(contentEl, "Faction", this.npc.faction);
    contentEl.createEl("hr", { cls: "npc-detail-divider" });
    this.addField(contentEl, "Personality", this.npc.personalityTraits);
    contentEl.createEl("hr", { cls: "npc-detail-divider" });
    this.addField(contentEl, "Appearance", this.npc.visualIdentifiers);

    new Setting(contentEl)
      .addButton((btn) =>
        btn
          .setButtonText("Edit")
          .setCta()
          .onClick(() => {
            this.close();
            this.onEdit();
          })
      )
      .addButton((btn) =>
        btn
          .setButtonText("Reset")
          .setClass("npc-btn-reset")
          .onClick(() => {
            this.close();
            this.onReset();
          })
      );
  }

  private addField(parent: HTMLElement, label: string, value: string) {
    const row = parent.createDiv({ cls: "npc-detail-row" });
    row.createEl("span", { text: label, cls: "npc-detail-label" });
    row.createEl("p", { text: value || "—", cls: "npc-detail-value" });
  }

  onClose() {
    this.contentEl.empty();
  }
}

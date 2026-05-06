import { Plugin, PluginSettingTab, Setting, TFile, TFolder, parseYaml } from "obsidian";
import { NpcListView, VIEW_TYPE_NPC } from "./npc-list-view";
import { NPC, NPCData, NpcPluginSettings } from "./types";

const DEFAULT_SETTINGS: NpcPluginSettings = {
  npcFolder: "NPCs",
};

export default class NpcGeneratorPlugin extends Plugin {
  npcData: NPCData = {};
  settings: NpcPluginSettings = DEFAULT_SETTINGS;

  async onload() {
    await this.loadSettings();

    this.registerView(
      VIEW_TYPE_NPC,
      (leaf) => new NpcListView(leaf, this)
    );

    this.addRibbonIcon("users", "NPC Tracker", () => {
      this.activateView();
    });

    this.addCommand({
      id: "open-npc-tracker",
      name: "Open NPC Tracker",
      callback: () => this.activateView(),
    });

    this.addSettingTab(new NpcSettingTab(this.app, this));

    this.app.workspace.onLayoutReady(async () => {
      await this.loadNpcData();
      this.app.workspace.getLeavesOfType(VIEW_TYPE_NPC).forEach((leaf) => {
        if (leaf.view instanceof NpcListView) {
          (leaf.view as NpcListView).render();
        }
      });
    });
  }

  async onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_NPC);
  }

  async loadSettings() {
    const saved = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, saved?.settings ?? {});
  }

  async saveSettings() {
    const saved = await this.loadData();
    await this.saveData({ ...saved, settings: this.settings });
  }

  async loadNpcData() {
    this.npcData = {};
    const folder = this.app.vault.getAbstractFileByPath(this.settings.npcFolder);
    if (!(folder instanceof TFolder)) return;

    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.read(child);
      const npc = this.parseNpcFile(content, child.basename);
      if (npc) this.npcData[npc.name] = npc;
    }
  }

  private parseNpcFile(content: string, filename: string): NPC | null {
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return null;
    try {
      const yaml = parseYaml(match[1]) as Record<string, unknown>;
      return {
        name: filename,
        role: (yaml.role as string) ?? "",
        location: (yaml.location as string) ?? "",
        faction: (yaml.faction as string) ?? "",
        disposition: (yaml.disposition as string) ?? "unknown",
        personalityTraits: (yaml.personalityTraits as string) ?? "",
        visualIdentifiers: (yaml.visualIdentifiers as string) ?? "",
        deceased: yaml.deceased === true,
      };
    } catch {
      return null;
    }
  }

  async deleteNpcFile(name: string) {
    const path = `${this.settings.npcFolder}/${name}.md`;
    const file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof TFile) {
      await this.app.vault.delete(file);
    }
    delete this.npcData[name];
  }

  async saveNpcFile(npc: NPC) {
    const folder = this.settings.npcFolder;
    const path = `${folder}/${npc.name}.md`;
    const content = this.buildMarkdown(npc);

    if (!this.app.vault.getAbstractFileByPath(folder)) {
      await this.app.vault.createFolder(folder);
    }

    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) {
      await this.app.vault.modify(existing, content);
    } else {
      await this.app.vault.create(path, content);
    }

    this.npcData[npc.name] = npc;
  }

  private buildMarkdown(npc: NPC): string {
    const dispositionLabel =
      npc.disposition.charAt(0).toUpperCase() + npc.disposition.slice(1);
    return [
      "---",
      `role: "${npc.role}"`,
      `location: "${npc.location}"`,
      `faction: "${npc.faction}"`,
      `disposition: ${npc.disposition}`,
      `personalityTraits: "${npc.personalityTraits.replace(/"/g, '\\"')}"`,
      `visualIdentifiers: "${npc.visualIdentifiers.replace(/"/g, '\\"')}"`,
      `deceased: ${npc.deceased}`,
      "cssclasses: npc-statblock",
      "---",
      "",
      ...(npc.deceased ? ['<div class="npc-deceased-stamp">DECEASED</div>', ""] : []),
      `# ${npc.name}`,
      ...(npc.role ? [`<p class="npc-role">${npc.role}</p>`, ""] : [""]),
      "---",
      "",
      `**Location:** ${npc.location || "—"}  `,
      `**Faction:** ${npc.faction || "—"}  `,
      `**Disposition:** <span class="npc-disp npc-disp--${npc.disposition}">${dispositionLabel}</span>`,
      "",
      "---",
      "",
      "## Personality",
      "",
      npc.personalityTraits || "—",
      "",
      "---",
      "",
      "## Appearance",
      "",
      npc.visualIdentifiers || "—",
    ].join("\n");
  }

  async activateView() {
    const { workspace } = this.app;

    let leaf = workspace.getLeavesOfType(VIEW_TYPE_NPC)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false)!;
      await leaf.setViewState({ type: VIEW_TYPE_NPC, active: true });
    }

    workspace.revealLeaf(leaf);
  }
}

class NpcSettingTab extends PluginSettingTab {
  plugin: NpcGeneratorPlugin;

  constructor(app: any, plugin: NpcGeneratorPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "NPC Generator Settings" });

    new Setting(containerEl)
      .setName("NPC folder")
      .setDesc("Vault folder where NPC notes are stored. Will be created if it doesn't exist.")
      .addText((text) =>
        text
          .setPlaceholder("NPCs")
          .setValue(this.plugin.settings.npcFolder)
          .onChange(async (value) => {
            this.plugin.settings.npcFolder = value.trim() || "NPCs";
            await this.plugin.saveSettings();
            await this.plugin.loadNpcData();
          })
      );
  }
}

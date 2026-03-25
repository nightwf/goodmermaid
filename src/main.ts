import { Plugin, App, PluginSettingTab, Setting } from 'obsidian';
import { renderMermaidSVG, renderMermaidASCII, THEMES } from 'beautiful-mermaid';

// ============================================================================
// Simple LRU Cache for rendered diagrams
// ============================================================================

class RenderCache {
  private cache: Map<string, { svg: string }> = new Map();
  private maxSize: number = 50;

  get(key: string): string | null {
    const entry = this.cache.get(key);
    if (entry) {
      this.cache.delete(key);
      this.cache.set(key, entry);
      return entry.svg;
    }
    return null;
  }

  set(key: string, svg: string): void {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, { svg });
  }

  clear(): void {
    this.cache.clear();
  }

  getCacheKey(source: string, theme: string): string {
    return `${theme}:${this.hashString(source)}`;
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
}

const renderCache = new RenderCache();

// ============================================================================
// Plugin Settings
// ============================================================================

interface BeautifulMermaidSettings {
  theme: string;
  followObsidianTheme: boolean;
  customBg: string;
  customFg: string;
  autoRender: boolean;
}

const DEFAULT_SETTINGS: BeautifulMermaidSettings = {
  theme: 'tokyo-night',
  followObsidianTheme: true,
  customBg: '#1a1b26',
  customFg: '#a9b1d6',
  autoRender: true,
};

const THEME_OPTIONS = [
  { label: 'Zinc Light', value: 'zinc-light' },
  { label: 'Zinc Dark', value: 'zinc-dark' },
  { label: 'Tokyo Night', value: 'tokyo-night' },
  { label: 'Tokyo Night Storm', value: 'tokyo-night-storm' },
  { label: 'Tokyo Night Light', value: 'tokyo-night-light' },
  { label: 'Catppuccin Mocha', value: 'catppuccin-mocha' },
  { label: 'Catppuccin Latte', value: 'catppuccin-latte' },
  { label: 'Nord', value: 'nord' },
  { label: 'Nord Light', value: 'nord-light' },
  { label: 'Dracula', value: 'dracula' },
  { label: 'GitHub Light', value: 'github-light' },
  { label: 'GitHub Dark', value: 'github-dark' },
  { label: 'Solarized Light', value: 'solarized-light' },
  { label: 'Solarized Dark', value: 'solarized-dark' },
  { label: 'One Dark', value: 'one-dark' },
];

// ============================================================================
// Theme Detection
// ============================================================================

function getObsidianTheme(): 'dark' | 'light' {
  if (document.body.classList.contains('theme-dark')) return 'dark';
  if (document.body.classList.contains('theme-light')) return 'light';
  return 'dark';
}

// ============================================================================
// Plugin Class
// ============================================================================

export default class BeautifulMermaidPlugin extends Plugin {
  settings: BeautifulMermaidSettings = DEFAULT_SETTINGS;

  async onload() {
    console.log('Loading Beautiful Mermaid plugin...');

    await this.loadSettings();
    this.injectStyles();

    // Register markdown post processor - try to detect mermaid blocks
    this.registerMarkdownPostProcessor((el) => {
      if (!this.settings.autoRender) return;

      // Check if this is a mermaid code block
      const codeEl = el.querySelector('code');
      if (!codeEl) return;

      const lang = codeEl.className || '';
      if (!lang.includes('language-mermaid') && !lang.includes('mermaid')) return;

      const source = codeEl.textContent || '';

      // Render
      try {
        const theme = this.getCurrentTheme();
        const svg = renderMermaidSVG(source.trim(), {
          ...theme,
          font: 'var(--font-family)',
        });

        el.innerHTML = `<div class="beautiful-mermaid-container">${svg}</div>`;
      } catch (error) {
        el.innerHTML = `<pre class="beautiful-mermaid-error">Mermaid Error: ${error instanceof Error ? error.message : String(error)}</pre>`;
      }
    });

    this.addCommands();
    this.addSettingTab(new BeautifulMermaidSettingTab(this.app, this));

    console.log('Beautiful Mermaid plugin loaded!');
  }

  injectStyles() {
    const styleId = 'beautiful-mermaid-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .beautiful-mermaid-container { margin: 1em 0; overflow-x: auto; }
      .beautiful-mermaid-container svg { max-width: 100%; height: auto; display: block; }
      .beautiful-mermaid-error {
        color: var(--text-error);
        padding: 10px;
        background: var(--background-secondary);
        border-radius: 4px;
        font-family: var(--font-family-monospace);
        font-size: 0.9em;
        white-space: pre-wrap;
      }
    `;
    document.head.appendChild(style);
  }

  renderMermaid(source: string, container: HTMLElement) {
    console.log('Beautiful Mermaid: Rendering, source length:', source.length);
    const theme = this.getCurrentTheme();
    console.log('Beautiful Mermaid: Theme:', JSON.stringify(theme).substring(0, 50));
    const cacheKey = renderCache.getCacheKey(source, JSON.stringify(theme));

    let svg = renderCache.get(cacheKey);

    if (!svg) {
      try {
        svg = renderMermaidSVG(source, {
          ...theme,
          font: 'var(--font-family)',
        });
        console.log('Beautiful Mermaid: SVG generated, length:', svg.length);
        renderCache.set(cacheKey, svg);
      } catch (error) {
        console.error('Beautiful Mermaid: Render error:', error);
        container.innerHTML = `<pre class="beautiful-mermaid-error">Mermaid Error: ${error instanceof Error ? error.message : String(error)}</pre>`;
        return;
      }
    }

    container.innerHTML = svg;
    const svgEl = container.querySelector('svg');
    if (svgEl) {
      svgEl.style.maxWidth = '100%';
      svgEl.style.height = 'auto';
    }
  }

  getCurrentTheme(): any {
    if (this.settings.followObsidianTheme) {
      const obsidianTheme = getObsidianTheme();
      const themeMap: Record<string, string> = {
        'dark': 'tokyo-night',
        'light': 'tokyo-night-light',
      };
      const themeName = themeMap[obsidianTheme] || 'tokyo-night';
      return THEMES[themeName] || THEMES['tokyo-night'];
    }

    if (this.settings.customBg && this.settings.customFg) {
      return { bg: this.settings.customBg, fg: this.settings.customFg };
    }

    return THEMES[this.settings.theme] || THEMES['tokyo-night'];
  }

  addCommands() {
    this.addCommand({
      id: 'bm-set-theme',
      name: 'Beautiful Mermaid: Quick Theme Switcher',
      checkCallback: (checking: boolean) => {
        if (checking) return true;
        const themes = THEME_OPTIONS.map(t => t.value);
        const currentIndex = themes.indexOf(this.settings.theme);
        const nextIndex = (currentIndex + 1) % themes.length;
        this.settings.theme = themes[nextIndex];
        this.settings.followObsidianTheme = false;
        this.saveSettings();
        renderCache.clear();
        this.app.workspace.trigger('markdown-preview:rerender');
      },
    });

    this.addCommand({
      id: 'bm-toggle-follow-obsidian',
      name: 'Beautiful Mermaid: Toggle Follow Obsidian Theme',
      checkCallback: (checking: boolean) => {
        if (checking) return true;
        this.settings.followObsidianTheme = !this.settings.followObsidianTheme;
        this.saveSettings();
        renderCache.clear();
        this.app.workspace.trigger('markdown-preview:rerender');
      },
    });

    this.addCommand({
      id: 'bm-copy-svg',
      name: 'Beautiful Mermaid: Copy SVG to Clipboard',
      editorCheckCallback: (checking: boolean, editor: any) => {
        if (checking) return true;
        const source = editor.getSelection();
        if (!source) return;
        const theme = this.getCurrentTheme();
        const svg = renderMermaidSVG(source, theme);
        navigator.clipboard.writeText(svg);
      },
    });

    this.addCommand({
      id: 'bm-copy-ascii',
      name: 'Beautiful Mermaid: Copy as ASCII',
      editorCheckCallback: (checking: boolean, editor: any) => {
        if (checking) return true;
        const source = editor.getSelection();
        if (!source) return;
        const ascii = renderMermaidASCII(source);
        navigator.clipboard.writeText(ascii);
      },
    });

    this.addCommand({
      id: 'bm-clear-cache',
      name: 'Beautiful Mermaid: Clear Render Cache',
      callback: () => {
        renderCache.clear();
        this.app.workspace.trigger('markdown-preview:rerender');
      },
    });
  }

  async loadSettings() {
    this.settings = { ...DEFAULT_SETTINGS, ...await this.loadData() };
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

// ============================================================================
// Settings Tab
// ============================================================================

class BeautifulMermaidSettingTab extends PluginSettingTab {
  plugin: BeautifulMermaidPlugin;

  constructor(app: App, plugin: BeautifulMermaidPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl('h2', { text: 'Beautiful Mermaid' });

    new Setting(containerEl)
      .setName('Enable Plugin')
      .setDesc('Render Mermaid diagrams with beautiful themes')
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.autoRender);
        toggle.onChange(async (value) => {
          this.plugin.settings.autoRender = value;
          await this.plugin.saveSettings();
          this.plugin.app.workspace.trigger('markdown-preview:rerender');
        });
      });

    new Setting(containerEl)
      .setName('Theme')
      .setDesc('Select a theme')
      .addDropdown((dropdown) => {
        THEME_OPTIONS.forEach((option) => {
          dropdown.addOption(option.value, option.label);
        });
        dropdown.setValue(this.plugin.settings.theme);
        dropdown.onChange(async (value) => {
          this.plugin.settings.theme = value;
          this.plugin.settings.followObsidianTheme = false;
          await this.plugin.saveSettings();
          renderCache.clear();
          this.plugin.app.workspace.trigger('markdown-preview:rerender');
        });
      });

    new Setting(containerEl)
      .setName('Follow Obsidian Theme')
      .setDesc('Auto switch between light/dark themes')
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.followObsidianTheme);
        toggle.onChange(async (value) => {
          this.plugin.settings.followObsidianTheme = value;
          await this.plugin.saveSettings();
          renderCache.clear();
          this.plugin.app.workspace.trigger('markdown-preview:rerender');
        });
      });

    containerEl.createEl('h3', { text: 'Custom Colors' });

    new Setting(containerEl)
      .setName('Background')
      .addText((text) => {
        text.setPlaceholder('#1a1b26');
        text.setValue(this.plugin.settings.customBg);
        text.onChange(async (value) => {
          this.plugin.settings.customBg = value;
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName('Foreground')
      .addText((text) => {
        text.setPlaceholder('#a9b1d6');
        text.setValue(this.plugin.settings.customFg);
        text.onChange(async (value) => {
          this.plugin.settings.customFg = value;
          await this.plugin.saveSettings();
        });
      });

    containerEl.createEl('h3', { text: 'Preview' });

    const previewContainer = containerEl.createDiv('preview-container');
    previewContainer.style.padding = '20px';
    previewContainer.style.border = '1px solid var(--border-color)';
    previewContainer.style.borderRadius = '5px';
    previewContainer.style.marginTop = '10px';

    this.updatePreview(previewContainer);

    new Setting(containerEl)
      .setName('Refresh')
      .addButton((button) => {
        button.setButtonText('Refresh Diagrams');
        button.onClick(() => {
          renderCache.clear();
          this.plugin.app.workspace.trigger('markdown-preview:rerender');
        });
      });
  }

  updatePreview(container: HTMLElement) {
    const theme = this.plugin.getCurrentTheme();
    const testDiagram = `graph TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[Action]\n  B -->|No| D[End]`;

    try {
      const svg = renderMermaidSVG(testDiagram, { ...theme, font: 'var(--font-family)' });
      container.innerHTML = svg;
      const svgEl = container.querySelector('svg');
      if (svgEl) {
        svgEl.style.maxWidth = '100%';
        svgEl.style.height = 'auto';
      }
    } catch (error) {
      container.innerHTML = `<pre class="beautiful-mermaid-error">Error: ${error}</pre>`;
    }
  }
}

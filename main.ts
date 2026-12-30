import { MarkdownView, Notice, Plugin } from 'obsidian';
import { getLocaleText } from './src/i18n';
import { MetadataDocumentController } from './src/metadata-controller';
import {
	cloneSettings,
	createDefaultSettings,
	loadSettings,
	type MetadataHiderSettings,
} from './src/settings';
import { MetadataHiderSettingTab } from './src/settings-tab';

const RELEVANT_VIEW_TYPES = new Set(['all-properties', 'file-properties', 'markdown']);

export default class MetadataHider extends Plugin {
	override settings: MetadataHiderSettings = createDefaultSettings();

	private readonly controllers = new Map<Document, MetadataDocumentController>();
	private readonly foldTimers = new Map<Window, number>();

	override async onload(): Promise<void> {
		await this.reloadSettings();
		this.addSettingTab(new MetadataHiderSettingTab(this));

		this.addCommand({
			id: 'toggle-empty-property-visibility',
			name: getLocaleText().command.toggleShowEmptyMetadata,
			callback: () => {
				void this.toggleEmptyPropertyVisibility();
			},
		});

		this.registerEvent(this.app.workspace.on('layout-change', () => this.syncControllers()));
		this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.syncControllers()));
		this.registerEvent(this.app.workspace.on('file-open', () => this.scheduleAutoFold()));
		this.app.workspace.onLayoutReady(() => {
			this.syncControllers();
			this.scheduleAutoFold();
		});
	}

	override onunload(): void {
		for (const controller of this.controllers.values()) {
			controller.destroy();
		}
		this.controllers.clear();

		for (const [window, timer] of this.foldTimers) {
			window.clearTimeout(timer);
		}
		this.foldTimers.clear();
	}

	override async onExternalSettingsChange(): Promise<void> {
		await this.reloadSettings();
		this.refreshControllers();
	}

	async replaceSettings(settings: MetadataHiderSettings): Promise<void> {
		const previousSettings = this.settings;
		this.settings = cloneSettings(settings);
		try {
			await this.saveData(this.settings);
			this.refreshControllers();
		} catch (error: unknown) {
			this.settings = previousSettings;
			this.refreshControllers();
			throw error;
		}
	}

	private async reloadSettings(): Promise<void> {
		const result = loadSettings(await this.loadData());
		this.settings = result.settings;

		for (const warning of result.warnings) {
			console.warn(`Metadata Hider: ${warning}`);
		}
		if (result.shouldPersist) {
			await this.saveData(this.settings);
		}
	}

	private async toggleEmptyPropertyVisibility(): Promise<void> {
		const settings = cloneSettings(this.settings);
		settings.showEmptyMetadataProperties = !settings.showEmptyMetadataProperties;

		try {
			await this.replaceSettings(settings);
			if (settings.notifyToggleShowEmptyMetadata) {
				const text = getLocaleText().command;
				new Notice(settings.showEmptyMetadataProperties
					? text.showEmptyMetadataOn
					: text.showEmptyMetadataOff);
			}
		} catch (error: unknown) {
			console.error('Metadata Hider could not toggle empty property visibility.', error);
			new Notice('Settings could not be saved.');
		}
	}

	private syncControllers(): void {
		const activeDocuments = new Set<Document>();
		this.app.workspace.iterateAllLeaves((leaf) => {
			if (RELEVANT_VIEW_TYPES.has(leaf.view.getViewType())) {
				activeDocuments.add(leaf.view.containerEl.ownerDocument);
			}
		});

		for (const document of activeDocuments) {
			if (this.controllers.has(document)) {
				continue;
			}
			try {
				const controller = new MetadataDocumentController(document, () => this.settings);
				controller.start();
				this.controllers.set(document, controller);
			} catch (error: unknown) {
				console.error('Metadata Hider could not initialize a document controller.', error);
			}
		}

		for (const [document, controller] of this.controllers) {
			if (!activeDocuments.has(document)) {
				controller.destroy();
				this.controllers.delete(document);
			}
		}
	}

	private refreshControllers(): void {
		for (const controller of this.controllers.values()) {
			controller.refresh();
		}
	}

	private scheduleAutoFold(): void {
		if (!this.settings.autoFold) {
			return;
		}

		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (view === null) {
			return;
		}
		const window = view.containerEl.ownerDocument.defaultView;
		if (window === null) {
			return;
		}

		const existingTimer = this.foldTimers.get(window);
		if (existingTimer !== undefined) {
			window.clearTimeout(existingTimer);
		}
		const timer = window.setTimeout(() => {
			this.foldTimers.delete(window);
			const container = view.containerEl.querySelector<HTMLElement>('.metadata-container');
			if (container === null || container.classList.contains('is-collapsed')) {
				return;
			}
			const heading = container.querySelector<HTMLElement>('.metadata-properties-heading');
			if (heading === null) {
				console.warn('Metadata Hider could not find the document properties heading to fold.');
				return;
			}
			heading.click();
		}, 100);
		this.foldTimers.set(window, timer);
	}
}

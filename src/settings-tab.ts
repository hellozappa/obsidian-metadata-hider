import {
	Notice,
	PluginSettingTab,
	type Plugin,
	type Setting,
	type SettingDefinitionItem,
	type SettingDefinitionList,
} from 'obsidian';
import { getLocaleText } from './i18n';
import {
	cloneSettings,
	type EntryHideSettings,
	type MetadataHiderSettings,
} from './settings';

type SettingsKey =
	| 'autoFold'
	| 'hideEmptyEntry'
	| 'hideEmptyEntryInSideDock'
	| 'hideWholeTableInSideDock'
	| 'notifyToggleShowEmptyMetadata'
	| 'propertiesVisible'
	| 'propertyHideAll'
	| 'showEmptyMetadataProperties';

export interface MetadataHiderSettingsHost {
	settings: MetadataHiderSettings;
	replaceSettings(settings: MetadataHiderSettings): Promise<void>;
}

export class MetadataHiderSettingTab extends PluginSettingTab {
	private readonly host: MetadataHiderSettingsHost;

	constructor(plugin: Plugin & MetadataHiderSettingsHost) {
		super(plugin.app, plugin);
		this.host = plugin;
	}

	override getSettingDefinitions(): SettingDefinitionItem<SettingsKey>[] {
		const text = getLocaleText().settings;

		return [
			{
				type: 'group',
				heading: text.behaviorHeading,
				items: [
					{
						name: text.autoFoldName,
						desc: text.autoFoldDesc,
						control: { type: 'toggle', key: 'autoFold' },
					},
					{
						name: text.hideEmptyName,
						desc: text.hideEmptyDesc,
						control: { type: 'toggle', key: 'hideEmptyEntry' },
					},
					{
						name: text.hideEmptySideDockName,
						desc: text.hideEmptySideDockDesc,
						control: { type: 'toggle', key: 'hideEmptyEntryInSideDock' },
					},
					{
						name: text.showEmptyName,
						desc: text.showEmptyDesc,
						control: { type: 'toggle', key: 'showEmptyMetadataProperties' },
					},
					{
						name: text.notifyName,
						desc: text.notifyDesc,
						control: { type: 'toggle', key: 'notifyToggleShowEmptyMetadata' },
					},
				],
			},
			{
				type: 'group',
				heading: text.visibilityHeading,
				items: [
					{
						name: text.alwaysVisibleName,
						desc: text.alwaysVisibleDesc,
						control: { type: 'textarea', key: 'propertiesVisible', rows: 3 },
					},
					{
						name: text.hideContainerName,
						desc: text.hideContainerDesc,
						control: { type: 'text', key: 'propertyHideAll' },
					},
					{
						name: text.hideContainerSideDockName,
						desc: text.hideContainerSideDockDesc,
						control: { type: 'toggle', key: 'hideWholeTableInSideDock' },
					},
				],
			},
			this.createEntryList(),
		];
	}

	override getControlValue(key: string): unknown {
		if (!isSettingsKey(key)) {
			return undefined;
		}

		return this.host.settings[key];
	}

	override async setControlValue(key: string, value: unknown): Promise<void> {
		if (!isSettingsKey(key)) {
			throw new Error(`Unknown Metadata Hider setting: ${key}`);
		}

		const settings = cloneSettings(this.host.settings);
		switch (key) {
			case 'autoFold':
			case 'hideEmptyEntry':
			case 'hideEmptyEntryInSideDock':
			case 'hideWholeTableInSideDock':
			case 'notifyToggleShowEmptyMetadata':
			case 'showEmptyMetadataProperties':
				if (typeof value !== 'boolean') {
					throw new Error(`Expected ${key} to be a boolean.`);
				}
				settings[key] = value;
				break;
			case 'propertiesVisible':
			case 'propertyHideAll':
				if (typeof value !== 'string') {
					throw new Error(`Expected ${key} to be a string.`);
				}
				settings[key] = value;
				break;
		}

		await this.host.replaceSettings(settings);
	}

	private createEntryList(): SettingDefinitionList<SettingsKey> {
		const text = getLocaleText().settings;

		return {
			type: 'list',
			heading: text.entriesHeading,
			emptyState: text.entriesEmpty,
			items: this.host.settings.entries.map((entry, index) => ({
				name: entry.name.length === 0 ? text.unnamedEntry : entry.name,
				render: (setting) => {
					setting.addText((component) => {
						component
							.setPlaceholder(text.entryNamePlaceholder)
							.setValue(entry.name)
							.onChange((value) => {
								this.updateEntryName(index, value);
							});
					});
					this.addEntryToggle(setting, index, 'tableInactive', text.tableInactive);
					this.addEntryToggle(setting, index, 'tableActive', text.tableActive);
					this.addEntryToggle(setting, index, 'fileProperties', text.fileProperties);
					this.addEntryToggle(setting, index, 'allProperties', text.allProperties);
				},
			})),
			onReorder: (oldIndex, newIndex) => {
				const settings = cloneSettings(this.host.settings);
				const [entry] = settings.entries.splice(oldIndex, 1);
				if (entry === undefined) {
					return;
				}
				settings.entries.splice(newIndex, 0, entry);
				this.persistDynamicSettings(settings);
			},
			onDelete: (index) => {
				const settings = cloneSettings(this.host.settings);
				settings.entries.splice(index, 1);
				this.persistDynamicSettings(settings);
			},
			addItem: {
				name: text.addEntry,
				action: () => {
					if (this.host.settings.entries.some((entry) => entry.name.trim().length === 0)) {
						new Notice(text.entryRequired);
						return;
					}
					const settings = cloneSettings(this.host.settings);
					settings.entries.push({
						name: '',
						hide: {
							allProperties: false,
							fileProperties: false,
							tableActive: false,
							tableInactive: true,
						},
					});
					this.persistDynamicSettings(settings);
				},
			},
		};
	}

	private addEntryToggle(
		setting: Setting,
		index: number,
		key: keyof EntryHideSettings,
		tooltip: string,
	): void {
		const entry = this.host.settings.entries[index];
		if (entry === undefined) {
			return;
		}

		setting.addToggle((component) => {
			component
				.setTooltip(tooltip)
				.setValue(entry.hide[key])
				.onChange((value) => {
					this.updateEntryHide(index, (hide) => {
						hide[key] = value;
						if (key === 'tableActive' && value) {
							hide.tableInactive = true;
						}
						if (key === 'tableInactive' && !value) {
							hide.tableActive = false;
						}
						return hide;
					});
				});
		});
	}

	private updateEntryHide(
		index: number,
		updateHide: (hide: EntryHideSettings) => EntryHideSettings,
	): void {
		const settings = cloneSettings(this.host.settings);
		const entry = settings.entries[index];
		if (entry === undefined) {
			return;
		}

		entry.hide = updateHide(entry.hide);
		this.persistDynamicSettings(settings);
	}

	private updateEntryName(index: number, name: string): void {
		const settings = cloneSettings(this.host.settings);
		const entry = settings.entries[index];
		if (entry === undefined) {
			return;
		}

		entry.name = name;
		this.persistSettingsWithoutRerender(settings);
	}

	private persistDynamicSettings(settings: MetadataHiderSettings): void {
		void this.host.replaceSettings(settings)
			.then(() => this.update())
			.catch((error: unknown) => this.reportSaveError(error));
	}

	private persistSettingsWithoutRerender(settings: MetadataHiderSettings): void {
		void this.host.replaceSettings(settings)
			.catch((error: unknown) => {
				this.reportSaveError(error);
			});
	}

	private reportSaveError(error: unknown): void {
		console.error('Metadata Hider could not save settings.', error);
		new Notice('Settings could not be saved.');
	}
}

function isSettingsKey(value: string): value is SettingsKey {
	return [
		'autoFold',
		'hideEmptyEntry',
		'hideEmptyEntryInSideDock',
		'hideWholeTableInSideDock',
		'notifyToggleShowEmptyMetadata',
		'propertiesVisible',
		'propertyHideAll',
		'showEmptyMetadataProperties',
	].includes(value);
}

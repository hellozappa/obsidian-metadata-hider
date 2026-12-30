export const CURRENT_SETTINGS_VERSION = 2;

export interface EntryHideSettings {
	tableInactive: boolean;
	tableActive: boolean;
	fileProperties: boolean;
	allProperties: boolean;
}

export interface EntrySettings {
	name: string;
	hide: EntryHideSettings;
}

export interface MetadataHiderSettings {
	settingsVersion: number;
	autoFold: boolean;
	hideEmptyEntry: boolean;
	hideEmptyEntryInSideDock: boolean;
	hideWholeTableInSideDock: boolean;
	propertiesVisible: string;
	showEmptyMetadataProperties: boolean;
	notifyToggleShowEmptyMetadata: boolean;
	propertyHideAll: string;
	entries: EntrySettings[];
}

export interface SettingsLoadResult {
	settings: MetadataHiderSettings;
	shouldPersist: boolean;
	warnings: string[];
}

type UnknownRecord = Record<string, unknown>;

export function createDefaultSettings(): MetadataHiderSettings {
	return {
		settingsVersion: CURRENT_SETTINGS_VERSION,
		autoFold: false,
		hideEmptyEntry: true,
		hideEmptyEntryInSideDock: false,
		hideWholeTableInSideDock: true,
		propertiesVisible: '',
		showEmptyMetadataProperties: false,
		notifyToggleShowEmptyMetadata: true,
		propertyHideAll: 'hide',
		entries: [],
	};
}

export function cloneSettings(settings: MetadataHiderSettings): MetadataHiderSettings {
	return {
		...settings,
		entries: settings.entries.map((entry) => ({
			name: entry.name,
			hide: { ...entry.hide },
		})),
	};
}

export function normalizePropertyKey(value: string): string {
	return value.trim().toLowerCase();
}

export function parsePropertyList(value: string): string[] {
	const unique = new Set<string>();

	for (const candidate of value.split(/[\n,]/u)) {
		const normalized = normalizePropertyKey(candidate);
		if (normalized.length > 0) {
			unique.add(normalized);
		}
	}

	return [...unique];
}

export function loadSettings(raw: unknown): SettingsLoadResult {
	const defaults = createDefaultSettings();
	if (!isRecord(raw)) {
		return {
			settings: defaults,
			shouldPersist: raw !== null && raw !== undefined,
			warnings: raw === null || raw === undefined
				? []
				: ['Stored settings were not an object and were replaced with defaults.'],
		};
	}

	const warnings: string[] = [];
	const entries = readEntries(raw.entries, warnings);
	const migratedEntries = entries.length === 0
		? migrateLegacyEntries(raw, warnings)
		: entries;
	const settings: MetadataHiderSettings = {
		settingsVersion: CURRENT_SETTINGS_VERSION,
		autoFold: readBoolean(raw, 'autoFold', defaults.autoFold, warnings),
		hideEmptyEntry: readBoolean(raw, 'hideEmptyEntry', defaults.hideEmptyEntry, warnings),
		hideEmptyEntryInSideDock: readBoolean(
			raw,
			'hideEmptyEntryInSideDock',
			defaults.hideEmptyEntryInSideDock,
			warnings,
		),
		hideWholeTableInSideDock: readBoolean(
			raw,
			'hideWholeTableInSideDock',
			defaults.hideWholeTableInSideDock,
			warnings,
		),
		propertiesVisible: readString(raw, 'propertiesVisible', defaults.propertiesVisible, warnings),
		showEmptyMetadataProperties: readBoolean(
			raw,
			'showEmptyMetadataProperties',
			defaults.showEmptyMetadataProperties,
			warnings,
		),
		notifyToggleShowEmptyMetadata: readBoolean(
			raw,
			'notifyToggleShowEmptyMetadata',
			defaults.notifyToggleShowEmptyMetadata,
			warnings,
		),
		propertyHideAll: readString(raw, 'propertyHideAll', defaults.propertyHideAll, warnings),
		entries: migratedEntries,
	};

	return {
		settings,
		shouldPersist: JSON.stringify(raw) !== JSON.stringify(settings),
		warnings,
	};
}

function isRecord(value: unknown): value is UnknownRecord {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readBoolean(
	record: UnknownRecord,
	key: string,
	fallback: boolean,
	warnings: string[],
): boolean {
	const value = record[key];
	if (value === undefined) {
		return fallback;
	}
	if (typeof value === 'boolean') {
		return value;
	}

	warnings.push(`Ignored non-boolean setting: ${key}.`);
	return fallback;
}

function readString(
	record: UnknownRecord,
	key: string,
	fallback: string,
	warnings: string[],
): string {
	const value = record[key];
	if (value === undefined) {
		return fallback;
	}
	if (typeof value === 'string') {
		return value;
	}

	warnings.push(`Ignored non-string setting: ${key}.`);
	return fallback;
}

function readEntries(value: unknown, warnings: string[]): EntrySettings[] {
	if (value === undefined) {
		return [];
	}
	if (!Array.isArray(value)) {
		warnings.push('Ignored non-array entries setting.');
		return [];
	}

	const entries: EntrySettings[] = [];
	for (const [index, candidate] of value.entries()) {
		if (!isRecord(candidate) || typeof candidate.name !== 'string') {
			warnings.push(`Ignored invalid entry at index ${index}.`);
			continue;
		}

		const name = candidate.name.trim();
		if (name.length === 0) {
			warnings.push(`Ignored unnamed entry at index ${index}.`);
			continue;
		}

		const hide = isRecord(candidate.hide) ? candidate.hide : {};
		entries.push({
			name,
			hide: {
				tableInactive: hide.tableInactive === true,
				tableActive: hide.tableActive === true,
				fileProperties: hide.fileProperties === true,
				allProperties: hide.allProperties === true,
			},
		});
	}

	return deduplicateEntries(entries);
}

function migrateLegacyEntries(record: UnknownRecord, warnings: string[]): EntrySettings[] {
	const hidden = typeof record.propertiesInvisible === 'string'
		? parsePropertyList(record.propertiesInvisible)
		: [];
	const alwaysHidden = typeof record.propertiesInvisibleAlways === 'string'
		? parsePropertyList(record.propertiesInvisibleAlways)
		: [];
	if (hidden.length === 0 && alwaysHidden.length === 0) {
		return [];
	}

	warnings.push('Migrated legacy hidden-property settings to entries.');
	const hiddenSet = new Set(hidden);
	const alwaysHiddenSet = new Set(alwaysHidden);
	const names = new Set([...hidden, ...alwaysHidden]);

	return [...names].map((name) => {
		const isAlwaysHidden = alwaysHiddenSet.has(name);
		return {
			name,
			hide: {
				tableInactive: hiddenSet.has(name) || isAlwaysHidden,
				tableActive: isAlwaysHidden,
				fileProperties: false,
				allProperties: false,
			},
		};
	});
}

function deduplicateEntries(entries: EntrySettings[]): EntrySettings[] {
	const deduplicated = new Map<string, EntrySettings>();

	for (const entry of entries) {
		const key = normalizePropertyKey(entry.name);
		const existing = deduplicated.get(key);
		if (existing === undefined) {
			deduplicated.set(key, entry);
			continue;
		}

		deduplicated.set(key, {
			name: existing.name,
			hide: {
				tableInactive: existing.hide.tableInactive || entry.hide.tableInactive,
				tableActive: existing.hide.tableActive || entry.hide.tableActive,
				fileProperties: existing.hide.fileProperties || entry.hide.fileProperties,
				allProperties: existing.hide.allProperties || entry.hide.allProperties,
			},
		});
	}

	return [...deduplicated.values()];
}

import {
	type EntrySettings,
	type MetadataHiderSettings,
	normalizePropertyKey,
	parsePropertyList,
} from './settings';

export type PropertyContext = 'document' | 'file-properties';

export type PropertyValueSnapshot =
	| { kind: 'boolean'; checked: boolean }
	| { kind: 'multi'; inputValue: string; selectedCount: number }
	| { kind: 'scalar'; values: string[] }
	| { kind: 'text'; value: string }
	| { kind: 'unknown' };

export interface PropertyVisibilityInput {
	context: PropertyContext;
	editing: boolean;
	empty: boolean;
	key: string;
}

export interface VisibilityRules {
	alwaysVisible: ReadonlySet<string>;
	entries: ReadonlyMap<string, EntrySettings>;
	hideEmptyEntry: boolean;
	hideEmptyEntryInSideDock: boolean;
	hideWholeTableInSideDock: boolean;
	propertyHideAll: string;
	showEmptyMetadataProperties: boolean;
}

export function createVisibilityRules(settings: MetadataHiderSettings): VisibilityRules {
	const entries = new Map<string, EntrySettings>();
	for (const entry of settings.entries) {
		entries.set(normalizePropertyKey(entry.name), entry);
	}

	return {
		alwaysVisible: new Set(parsePropertyList(settings.propertiesVisible)),
		entries,
		hideEmptyEntry: settings.hideEmptyEntry,
		hideEmptyEntryInSideDock: settings.hideEmptyEntryInSideDock,
		hideWholeTableInSideDock: settings.hideWholeTableInSideDock,
		propertyHideAll: normalizePropertyKey(settings.propertyHideAll),
		showEmptyMetadataProperties: settings.showEmptyMetadataProperties,
	};
}

export function shouldHideProperty(
	rules: VisibilityRules,
	input: PropertyVisibilityInput,
): boolean {
	const key = normalizePropertyKey(input.key);
	const entry = rules.entries.get(key);

	if (input.context === 'file-properties' && entry?.hide.fileProperties === true) {
		return true;
	}

	if (input.context === 'document') {
		if (entry?.hide.tableActive === true) {
			return true;
		}
		if (!input.editing && entry?.hide.tableInactive === true) {
			return true;
		}
	}

	if (input.editing || rules.alwaysVisible.has(key)) {
		return false;
	}
	if (!rules.hideEmptyEntry || rules.showEmptyMetadataProperties) {
		return false;
	}
	if (input.context === 'file-properties' && !rules.hideEmptyEntryInSideDock) {
		return false;
	}

	return input.empty;
}

export function shouldHidePropertiesSection(
	rules: VisibilityRules,
	context: PropertyContext,
	key: string,
	value: PropertyValueSnapshot,
): boolean {
	if (rules.propertyHideAll === '' || normalizePropertyKey(key) !== rules.propertyHideAll) {
		return false;
	}
	if (context === 'file-properties' && !rules.hideWholeTableInSideDock) {
		return false;
	}

	return (value.kind === 'boolean' && value.checked)
		|| (value.kind === 'text' && value.value.trim().toLowerCase() === 'true');
}

export function isPropertyValueEmpty(snapshot: PropertyValueSnapshot): boolean {
	switch (snapshot.kind) {
		case 'boolean':
			return false;
		case 'multi':
			return snapshot.selectedCount === 0 && snapshot.inputValue.trim().length === 0;
		case 'scalar':
			return snapshot.values.every((value) => value.trim().length === 0);
		case 'text':
			return snapshot.value.trim().length === 0;
		case 'unknown':
			return false;
	}
}

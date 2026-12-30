import { describe, expect, it } from 'vitest';
import { createDefaultSettings, loadSettings } from '../src/settings';
import {
	createVisibilityRules,
	isPropertyValueEmpty,
	shouldHidePropertiesSection,
	shouldHideProperty,
} from '../src/visibility';

describe('property visibility', () => {
	it('hides an empty document property unless the table is being edited', () => {
		const rules = createVisibilityRules(createDefaultSettings());

		expect(shouldHideProperty(rules, {
			context: 'document',
			editing: false,
			empty: true,
			key: 'status',
		})).toBe(true);
		expect(shouldHideProperty(rules, {
			context: 'document',
			editing: true,
			empty: true,
			key: 'status',
		})).toBe(false);
	});

	it('keeps configured properties visible when empty', () => {
		const settings = createDefaultSettings();
		settings.propertiesVisible = 'Status';
		const rules = createVisibilityRules(settings);

		expect(shouldHideProperty(rules, {
			context: 'document',
			editing: false,
			empty: true,
			key: 'status',
		})).toBe(false);
	});

	it('gives explicit hiding rules precedence over empty-value behavior', () => {
		const settings = createDefaultSettings();
		settings.showEmptyMetadataProperties = true;
		settings.entries = [{
			name: 'secret',
			hide: {
				allProperties: false,
				fileProperties: true,
				tableActive: true,
				tableInactive: true,
			},
		}];
		const rules = createVisibilityRules(settings);

		expect(shouldHideProperty(rules, {
			context: 'document',
			editing: true,
			empty: false,
			key: 'SECRET',
		})).toBe(true);
		expect(shouldHideProperty(rules, {
			context: 'file-properties',
			editing: false,
			empty: false,
			key: 'secret',
		})).toBe(true);
	});

	it('does not hide empty File Properties values unless configured', () => {
		const settings = createDefaultSettings();
		const rules = createVisibilityRules(settings);

		expect(shouldHideProperty(rules, {
			context: 'file-properties',
			editing: false,
			empty: true,
			key: 'status',
		})).toBe(false);

		settings.hideEmptyEntryInSideDock = true;
		const sideDockRules = createVisibilityRules(settings);
		expect(shouldHideProperty(sideDockRules, {
			context: 'file-properties',
			editing: false,
			empty: true,
			key: 'status',
		})).toBe(true);
	});
});

describe('whole properties section visibility', () => {
	const rules = createVisibilityRules(createDefaultSettings());

	it('hides the section for the configured checked checkbox or text true', () => {
		expect(shouldHidePropertiesSection(rules, 'document', 'hide', { kind: 'boolean', checked: true })).toBe(true);
		expect(shouldHidePropertiesSection(rules, 'document', 'hide', { kind: 'text', value: 'true' })).toBe(true);
	});

	it('keeps the section visible for false, unrelated values, and unrelated properties', () => {
		expect(shouldHidePropertiesSection(rules, 'document', 'hide', { kind: 'boolean', checked: false })).toBe(false);
		for (const value of ['', 'false', 'true story', '1']) {
			expect(shouldHidePropertiesSection(rules, 'document', 'hide', { kind: 'text', value })).toBe(false);
		}
		expect(shouldHidePropertiesSection(rules, 'document', 'other', { kind: 'text', value: 'true' })).toBe(false);
	});

	it('preserves the existing File Properties opt-out', () => {
		const { settings } = loadSettings({ propertyHideAll: 'hide', hideWholeTableInSideDock: false });
		const documentOnly = createVisibilityRules(settings);
		const value = { kind: 'text', value: 'true' } as const;

		expect(shouldHidePropertiesSection(documentOnly, 'document', 'hide', value)).toBe(true);
		expect(shouldHidePropertiesSection(documentOnly, 'file-properties', 'hide', value)).toBe(false);
		expect(shouldHidePropertiesSection(rules, 'file-properties', 'hide', value)).toBe(true);
	});
});

describe('empty value detection', () => {
	it('treats boolean properties as populated even when unchecked', () => {
		expect(isPropertyValueEmpty({ kind: 'boolean', checked: false })).toBe(false);
	});

	it('recognizes scalar, text, and multi-select emptiness', () => {
		expect(isPropertyValueEmpty({ kind: 'scalar', values: ['', '  '] })).toBe(true);
		expect(isPropertyValueEmpty({ kind: 'scalar', values: ['0'] })).toBe(false);
		expect(isPropertyValueEmpty({ kind: 'text', value: '\n\t' })).toBe(true);
		expect(isPropertyValueEmpty({
			kind: 'multi',
			inputValue: '',
			selectedCount: 0,
		})).toBe(true);
		expect(isPropertyValueEmpty({
			kind: 'multi',
			inputValue: '',
			selectedCount: 1,
		})).toBe(false);
	});

	it('does not hide unknown structures defensively', () => {
		expect(isPropertyValueEmpty({ kind: 'unknown' })).toBe(false);
	});
});


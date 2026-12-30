import { describe, expect, it } from 'vitest';
import {
	CURRENT_SETTINGS_VERSION,
	createDefaultSettings,
	loadSettings,
	normalizePropertyKey,
	parsePropertyList,
} from '../src/settings';

describe('settings', () => {
	it('creates independent defaults', () => {
		const first = createDefaultSettings();
		const second = createDefaultSettings();

		first.entries.push({
			name: 'private',
			hide: {
				allProperties: false,
				fileProperties: false,
				tableActive: false,
				tableInactive: true,
			},
		});

		expect(second.entries).toEqual([]);
		expect(second.settingsVersion).toBe(CURRENT_SETTINGS_VERSION);
	});

	it('normalizes and deduplicates property lists', () => {
		expect(parsePropertyList(' Status,\nstatus, Owner ,')).toEqual(['status', 'owner']);
		expect(normalizePropertyKey('  MiXeD  ')).toBe('mixed');
	});

	it('migrates legacy property rules without losing their meaning', () => {
		const result = loadSettings({
			propertiesInvisible: 'status, owner',
			propertiesInvisibleAlways: 'owner, secret',
		});

		expect(result.shouldPersist).toBe(true);
		expect(result.warnings).toContain('Migrated legacy hidden-property settings to entries.');
		expect(result.settings.entries).toEqual([
			{
				name: 'status',
				hide: {
					allProperties: false,
					fileProperties: false,
					tableActive: false,
					tableInactive: true,
				},
			},
			{
				name: 'owner',
				hide: {
					allProperties: false,
					fileProperties: false,
					tableActive: true,
					tableInactive: true,
				},
			},
			{
				name: 'secret',
				hide: {
					allProperties: false,
					fileProperties: false,
					tableActive: true,
					tableInactive: true,
				},
			},
		]);
	});

	it('merges duplicate current entries case-insensitively', () => {
		const result = loadSettings({
			settingsVersion: CURRENT_SETTINGS_VERSION,
			entries: [
				{
					name: 'Status',
					hide: { tableInactive: true },
				},
				{
					name: ' status ',
					hide: { allProperties: true, tableActive: true },
				},
			],
		});

		expect(result.settings.entries).toEqual([
			{
				name: 'Status',
				hide: {
					allProperties: true,
					fileProperties: false,
					tableActive: true,
					tableInactive: true,
				},
			},
		]);
	});

	it('falls back safely when stored values have invalid types', () => {
		const result = loadSettings({
			settingsVersion: CURRENT_SETTINGS_VERSION,
			hideEmptyEntry: 'yes',
			entries: 'not-an-array',
		});

		expect(result.settings.hideEmptyEntry).toBe(true);
		expect(result.settings.entries).toEqual([]);
		expect(result.shouldPersist).toBe(true);
		expect(result.warnings).toEqual([
			'Ignored non-array entries setting.',
			'Ignored non-boolean setting: hideEmptyEntry.',
		]);
	});
});


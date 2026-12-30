import type { MetadataHiderSettings } from './settings';
import { normalizePropertyKey } from './settings';
import {
	createVisibilityRules,
	isPropertyValueEmpty,
	type PropertyContext,
	type PropertyValueSnapshot,
	shouldHideProperty,
} from './visibility';

const HIDDEN_CLASS = 'metadata-hider-is-hidden';
const EDITING_CLASS = 'metadata-hider-is-editing';
const PROPERTY_CONTAINER_SELECTOR = [
	'.workspace-leaf-content[data-type="markdown"] .metadata-container',
	'.workspace-leaf-content[data-type="file-properties"] .metadata-container',
].join(', ');

export class MetadataDocumentController {
	private animationFrame: number | null = null;
	private observer: MutationObserver | null = null;
	private readonly window: Window;

	constructor(
		private readonly document: Document,
		private readonly getSettings: () => MetadataHiderSettings,
	) {
		const window = document.defaultView;
		if (window === null) {
			throw new Error('Metadata Hider could not resolve the document window.');
		}
		this.window = window;
	}

	start(): void {
		const body = this.document.body;
		if (body === null) {
			throw new Error('Metadata Hider could not observe a document without a body.');
		}

		this.document.addEventListener('focusin', this.handleInteraction);
		this.document.addEventListener('focusout', this.handleInteraction);
		this.document.addEventListener('input', this.handleInteraction);
		this.document.addEventListener('change', this.handleInteraction);
		const observer = new MutationObserver(this.handleMutations);
		observer.observe(body, {
			characterData: true,
			childList: true,
			subtree: true,
		});
		this.observer = observer;
		this.refresh();
	}

	refresh(): void {
		const rules = createVisibilityRules(this.getSettings());
		const containers = this.document.querySelectorAll<HTMLElement>(PROPERTY_CONTAINER_SELECTOR);

		for (const container of containers) {
			const context = getPropertyContext(container);
			const editing = container.contains(this.document.activeElement);
			container.classList.toggle(EDITING_CLASS, editing);

			const rows = container.querySelectorAll<HTMLElement>('.metadata-property[data-property-key]');
			for (const row of rows) {
				const key = row.dataset.propertyKey;
				if (key === undefined) {
					row.classList.remove(HIDDEN_CLASS);
					continue;
				}

				row.classList.toggle(HIDDEN_CLASS, shouldHideProperty(rules, {
					context,
					editing,
					empty: isPropertyValueEmpty(snapshotPropertyValue(row)),
					key,
				}));
			}

			container.classList.toggle(
				HIDDEN_CLASS,
				shouldHideContainer(container, rules.propertyHideAll),
			);
		}

		this.refreshAllProperties(rules.entries);
	}

	destroy(): void {
		this.observer?.disconnect();
		this.observer = null;
		if (this.animationFrame !== null) {
			this.window.cancelAnimationFrame(this.animationFrame);
			this.animationFrame = null;
		}

		this.document.removeEventListener('focusin', this.handleInteraction);
		this.document.removeEventListener('focusout', this.handleInteraction);
		this.document.removeEventListener('input', this.handleInteraction);
		this.document.removeEventListener('change', this.handleInteraction);

		for (const element of this.document.querySelectorAll<HTMLElement>(
			`.${HIDDEN_CLASS}, .${EDITING_CLASS}`,
		)) {
			element.classList.remove(HIDDEN_CLASS, EDITING_CLASS);
		}
	}

	private readonly handleInteraction = (): void => {
		this.scheduleRefresh();
	};

	private readonly handleMutations = (): void => {
		this.scheduleRefresh();
	};

	private scheduleRefresh(): void {
		if (this.animationFrame !== null) {
			return;
		}

		this.animationFrame = this.window.requestAnimationFrame(() => {
			this.animationFrame = null;
			this.refresh();
		});
	}

	private refreshAllProperties(entries: ReadonlyMap<string, { hide: { allProperties: boolean } }>): void {
		const hiddenKeys = new Set<string>();
		for (const [key, entry] of entries) {
			if (entry.hide.allProperties) {
				hiddenKeys.add(key);
			}
		}

		const views = this.document.querySelectorAll<HTMLElement>(
			'.workspace-leaf-content[data-type="all-properties"] .view-content',
		);
		for (const view of views) {
			for (const item of view.querySelectorAll<HTMLElement>('.tree-item')) {
				const label = item.querySelector<HTMLElement>('.tree-item-inner')?.textContent;
				const key = label === null || label === undefined ? '' : normalizePropertyKey(label);
				item.classList.toggle(HIDDEN_CLASS, key.length > 0 && hiddenKeys.has(key));
			}
		}
	}
}

function getPropertyContext(container: HTMLElement): PropertyContext {
	return container.closest('.workspace-leaf-content[data-type="file-properties"]') === null
		? 'document'
		: 'file-properties';
}

function shouldHideContainer(container: HTMLElement, propertyKey: string): boolean {
	if (propertyKey.length === 0) {
		return false;
	}

	for (const row of container.querySelectorAll<HTMLElement>('.metadata-property[data-property-key]')) {
		if (normalizePropertyKey(row.dataset.propertyKey ?? '') !== propertyKey) {
			continue;
		}

		return row.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked === true;
	}

	return false;
}

function snapshotPropertyValue(row: HTMLElement): PropertyValueSnapshot {
	const value = row.querySelector<HTMLElement>('.metadata-property-value');
	if (value === null) {
		return { kind: 'unknown' };
	}

	if (value.querySelector<HTMLInputElement>('input[type="checkbox"]') !== null) {
		return { kind: 'boolean' };
	}

	const multiSelect = value.querySelector<HTMLElement>('.multi-select-container');
	if (multiSelect !== null) {
		return {
			kind: 'multi',
			inputValue: multiSelect.querySelector<HTMLInputElement>('.multi-select-input')?.value ?? '',
			selectedCount: multiSelect.querySelectorAll(
				'.multi-select-pill, .multi-select-item, .multi-select-option',
			).length,
		};
	}

	const inputs = value.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
	if (inputs.length > 0) {
		return {
			kind: 'scalar',
			values: [...inputs].map((input) => input.value),
		};
	}

	const editable = value.querySelector<HTMLElement>('[contenteditable="true"]');
	if (editable !== null) {
		return { kind: 'text', value: editable.textContent ?? '' };
	}

	const renderedText = value.querySelector<HTMLElement>('.mod-truncate, .metadata-input-longtext');
	if (renderedText !== null) {
		return { kind: 'text', value: renderedText.textContent ?? '' };
	}

	return { kind: 'text', value: value.textContent ?? '' };
}

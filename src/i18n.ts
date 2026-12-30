import { getLanguage } from 'obsidian';

export interface LocaleText {
	command: {
		toggleShowEmptyMetadata: string;
		showEmptyMetadataOn: string;
		showEmptyMetadataOff: string;
	};
	settings: {
		behaviorHeading: string;
		autoFoldName: string;
		autoFoldDesc: string;
		hideEmptyName: string;
		hideEmptyDesc: string;
		hideEmptySideDockName: string;
		hideEmptySideDockDesc: string;
		showEmptyName: string;
		showEmptyDesc: string;
		notifyName: string;
		notifyDesc: string;
		visibilityHeading: string;
		alwaysVisibleName: string;
		alwaysVisibleDesc: string;
		hideContainerName: string;
		hideContainerDesc: string;
		hideContainerSideDockName: string;
		hideContainerSideDockDesc: string;
		entriesHeading: string;
		entriesEmpty: string;
		addEntry: string;
		unnamedEntry: string;
		entryNamePlaceholder: string;
		entryRequired: string;
		tableInactive: string;
		tableActive: string;
		fileProperties: string;
		allProperties: string;
	};
}

const EN: LocaleText = {
	command: {
		toggleShowEmptyMetadata: 'Toggle empty property visibility',
		showEmptyMetadataOn: 'Metadata Hider is showing empty properties.',
		showEmptyMetadataOff: 'Metadata Hider is hiding empty properties according to its settings.',
	},
	settings: {
		behaviorHeading: 'Behavior',
		autoFoldName: 'Automatically fold document properties',
		autoFoldDesc: 'Fold the properties section when a note opens.',
		hideEmptyName: 'Hide empty properties',
		hideEmptyDesc: 'Hide properties whose rendered value is empty.',
		hideEmptySideDockName: 'Hide empty properties in File Properties',
		hideEmptySideDockDesc: 'Apply empty-property hiding to the File Properties side panel.',
		showEmptyName: 'Show empty properties',
		showEmptyDesc: 'Temporarily override empty-property hiding. The command palette toggles the same setting.',
		notifyName: 'Show a notice when toggling empty properties',
		notifyDesc: 'Confirm whether the command is showing or hiding empty properties.',
		visibilityHeading: 'Visibility rules',
		alwaysVisibleName: 'Properties that remain visible',
		alwaysVisibleDesc: 'Comma- or line-separated property names that remain visible when empty.',
		hideContainerName: 'Property that hides the properties section',
		hideContainerDesc: 'Hide the properties section when this property is checked or contains the text “true”.',
		hideContainerSideDockName: 'Hide the whole section in File Properties',
		hideContainerSideDockDesc: 'Apply the whole-section rule to the File Properties panel as well.',
		entriesHeading: 'Properties to hide',
		entriesEmpty: 'No property-specific hiding rules.',
		addEntry: 'Add property rule',
		unnamedEntry: 'Unnamed property',
		entryNamePlaceholder: 'Property name',
		entryRequired: 'Enter a property name before adding another rule.',
		tableInactive: 'Hide when document properties are not being edited',
		tableActive: 'Always hide in document properties',
		fileProperties: 'Hide in File Properties',
		allProperties: 'Hide in All Properties',
	},
};

const ZH: LocaleText = {
	command: {
		toggleShowEmptyMetadata: '切换空白属性的可见性',
		showEmptyMetadataOn: 'Metadata Hider 正在显示空白属性。',
		showEmptyMetadataOff: 'Metadata Hider 正在根据设置隐藏空白属性。',
	},
	settings: {
		behaviorHeading: '行为',
		autoFoldName: '自动折叠文档属性',
		autoFoldDesc: '打开笔记时折叠属性区域。',
		hideEmptyName: '隐藏空白属性',
		hideEmptyDesc: '隐藏渲染值为空的属性。',
		hideEmptySideDockName: '在文件属性中隐藏空白属性',
		hideEmptySideDockDesc: '将空白属性隐藏规则应用于文件属性侧边栏。',
		showEmptyName: '显示空白属性',
		showEmptyDesc: '临时覆盖空白属性隐藏规则；命令面板会切换同一设置。',
		notifyName: '切换空白属性时显示通知',
		notifyDesc: '确认命令当前是在显示还是隐藏空白属性。',
		visibilityHeading: '可见性规则',
		alwaysVisibleName: '始终显示的属性',
		alwaysVisibleDesc: '使用逗号或换行分隔，即使为空也保持可见的属性名称。',
		hideContainerName: '隐藏整个属性区域的属性',
		hideContainerDesc: '此属性已勾选或其文本为“true”时隐藏整个属性区域。',
		hideContainerSideDockName: '在文件属性中隐藏整个区域',
		hideContainerSideDockDesc: '同时将整个区域的隐藏规则应用于文件属性面板。',
		entriesHeading: '要隐藏的属性',
		entriesEmpty: '没有特定属性的隐藏规则。',
		addEntry: '添加属性规则',
		unnamedEntry: '未命名属性',
		entryNamePlaceholder: '属性名称',
		entryRequired: '请先输入属性名称，再添加其他规则。',
		tableInactive: '未编辑文档属性时隐藏',
		tableActive: '始终在文档属性中隐藏',
		fileProperties: '在文件属性中隐藏',
		allProperties: '在所有属性中隐藏',
	},
};

export function getLocaleText(): LocaleText {
	return getLanguage().toLowerCase().startsWith('zh') ? ZH : EN;
}

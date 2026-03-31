/**
 * color themes
 */

const tintColorLight = '#000';
const tintColorDark = '#fff';

const infoDark = '#8eb152ff';
const infoLight = '#A4D156';

const eventDark = '#d88a1d';
const eventLight = '#FF9F1C';

export const Colors = {
    light: {
        text: '#11181C',
        background: '#fff',
        backgroundDisabled: '#f5f5f5',
        tint: tintColorLight,
        icon: '#687076',
        tabBarBackground: '#fff',
        tabBarCurrentBox: '#e0e0e0',
        tabIconDefault: '#444',
        tabIconSelected: tintColorLight,
        gridItemBorder: '#e0e0e0',
        gridItemBg: '#fff',
        inputBackground: '#FAFAFA',
        inputBorder: '#ddd',
        placeholder: '#999',
        separator: '#ccc',
        info: infoLight,
        event: eventLight,
        badge: '#e0e0e0',
        favorite: '#FFD700',
        card: '#f9f9f9',
        secondary: '#007AFF',
        danger: '#FF3B30',
        success: '#34C759',
        warning: '#FF9500',
    },
    dark: {
        text: '#ECEDEE',
        background: '#1a1a1d',
        backgroundDisabled: '#222225',
        tint: tintColorDark,
        icon: '#9BA1A6',
        tabBarBackground: '#151518',
        tabBarCurrentBox: '#26262a',
        tabIconDefault: '#9BA1A6',
        tabIconSelected: tintColorDark,
        gridItemBorder: '#333',
        gridItemBg: '#1a1a1d',
        inputBackground: '#222',
        inputBorder: '#333',
        placeholder: '#888',
        separator: '#333',
        info: infoDark,
        event: eventDark,
        badge: '#3d3d3d',
        favorite: '#FFD700',
        card: '#2A2A2D',
        secondary: '#0A84FF',
        danger: '#FF453A',
        success: '#30D158',
        warning: '#FF9F0A',
    },
};

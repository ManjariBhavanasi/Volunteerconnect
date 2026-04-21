export const Colors = {
    primary: '#3A8B50',
    primaryLight: '#E8F5E9',
    danger: '#F44336',
    dangerLight: '#FFEBEE',

    dark: {
        background: '#121212',
        surface: '#1E1E1E',
        card: '#2C2C2C',
        text: '#FFFFFF',
        subtext: '#AAAAAA',
        placeholder: '#888888',
        border: '#333333',
    },
    light: {
        background: '#F8F9FA',
        surface: '#FFFFFF',
        card: '#F1F3F5',
        text: '#333333',
        subtext: '#666666',
        placeholder: '#666666',
        border: '#E0E0E0',
    },
};

export const Typography = {
    heading: { fontSize: 20, fontWeight: 'bold' as const },
    subheading: { fontSize: 16, fontWeight: '600' as const },
    body: { fontSize: 14 },
    caption: { fontSize: 12 },
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 20,
    xl: 24,
};

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    full: 999,
};

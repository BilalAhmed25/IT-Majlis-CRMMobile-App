export const FONTS = {
    regular: 'GoogleSans_400Regular',
    medium: 'GoogleSans_500Medium',
    semiBold: 'GoogleSans_600SemiBold',
    bold: 'GoogleSans_700Bold'
};

export const COLORS = {
    canvas: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceMuted: '#F9FAFB',
    border: '#E4E7EC',
    borderSubtle: '#EAECF0',
    borderFocus: '#006837',

    primary: '#006837',
    primarySoft: '#EBF7F0',
    primaryBorder: '#A7E3C0',
    primaryPressed: '#00522B',

    textPrimary: '#101828',
    textSecondary: '#475467',
    textMuted: '#667085',
    textPlaceholder: '#98A2B3',
    textOnPrimary: '#FFFFFF',

    successBg: '#ECFDF3',
    successText: '#067647',
    successBorder: '#ABEFC6',

    warningBg: '#FFFAEB',
    warningText: '#B54708',
    warningBorder: '#FEDF89',

    dangerBg: '#FEF3F2',
    dangerText: '#B42318',
    dangerBorder: '#FECDCA',

    infoBg: '#EFF4FF',
    infoText: '#1D4ED8',
    infoBorder: '#C7D7FE',

    neutralBg: '#F2F4F7',
    neutralText: '#344054',
    neutralBorder: '#E4E7EC',

    skeletonBase: '#EAECF0',
    skeletonHighlight: '#F2F4F7'
};

export const SPACING = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32
};

export const RADII = {
    xs: 6,
    sm: 10,
    md: 12,
    card: 16,
    cardLg: 20,
    pill: 999
};

export const TYPOGRAPHY = {
    h1: {
        fontFamily: FONTS.bold,
        fontSize: 24,
        lineHeight: 30,
        letterSpacing: -0.4,
        color: COLORS.textPrimary
    },
    h2: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        lineHeight: 24,
        letterSpacing: -0.2,
        color: COLORS.textPrimary
    },
    h3: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        lineHeight: 21,
        color: COLORS.textPrimary
    },
    body: {
        fontFamily: FONTS.regular,
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.textSecondary
    },
    bodyMedium: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.textPrimary
    },
    caption: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 17,
        color: COLORS.textMuted
    },
    label: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        lineHeight: 15,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        color: COLORS.textMuted
    },
    metric: {
        fontFamily: FONTS.bold,
        fontSize: 26,
        lineHeight: 32,
        letterSpacing: -0.5,
        color: COLORS.textPrimary,
        fontVariant: ['tabular-nums']
    },
    tabular: {
        fontVariant: ['tabular-nums']
    }
};

export const MOTION = {
    enterDuration: 240,
    staggerDelay: 45,
    pressScale: 0.98
};

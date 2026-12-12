import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: SPACING.sm,
        marginBottom: 20
    },
    headerTextCol: {
        flex: 1
    },
    title: {
        ...TYPOGRAPHY.h1
    },
    subtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    gpsPillBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder
    },
    gpsPillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.primary,
        includeFontPadding: false,
    },
    cityWrap: {
        marginBottom: SPACING.md
    },
    nextCard: {
        borderRadius: 22,
        marginBottom: SPACING.md,
        overflow: 'hidden',
        position: 'relative',
        height: 176,
        backgroundColor: '#0B1838'
    },
    nextBgImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: 204
    },
    nextCardContent: {
        flex: 1,
        zIndex: 1,
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.lg,
        justifyContent: 'space-between'
    },
    nextTopRow: {
        zIndex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end'
    },
    nextDateText: {
        fontFamily: FONTS.medium,
        fontSize: 11.5,
        lineHeight: 15,
        color: 'rgba(255, 255, 255, 0.9)',
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    nextInfoCol: {
        zIndex: 1,
        alignItems: 'flex-start',
        marginTop: SPACING.xs
    },
    nextName: {
        fontFamily: FONTS.bold,
        fontSize: 28,
        lineHeight: 32,
        color: COLORS.textOnPrimary,
        includeFontPadding: false
    },
    nextTimeText: {
        fontFamily: FONTS.bold,
        fontSize: 21,
        lineHeight: 25,
        color: COLORS.textOnPrimary,
        marginTop: 2,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    nextCountdownRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 4
    },
    nextCountdown: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        lineHeight: 16,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    nextLabel: {
        zIndex: 1,
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 15,
        color: 'rgba(255, 255, 255, 0.85)',
        marginTop: SPACING.sm,
        includeFontPadding: false
    },
    alertStatusBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md,
        gap: SPACING.sm
    },
    alertStatusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flex: 1
    },
    alertStatusText: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        color: COLORS.textSecondary,
        flex: 1
    },
    sourceBadgeText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.primary
    },
    listCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.xs,
        marginBottom: SPACING.md
    },
    prayerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle,
        gap: SPACING.sm
    },
    prayerRowLast: {
        borderBottomWidth: 0
    },
    prayerRowActive: {
        borderRadius: 14,
        borderBottomWidth: 0,
        marginHorizontal: -8,
        paddingHorizontal: 10,
        marginVertical: 2
    },
    prayerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    prayerIconCircle: {
        width: 36,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center'
    },
    prayerIconCircleActive: {
        backgroundColor: COLORS.primarySoft
    },
    prayerTextCol: {
        flex: 1
    },
    prayerName: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        lineHeight: 19,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    prayerNameActive: {
        color: COLORS.primary
    },
    prayerSub: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        lineHeight: 15,
        color: COLORS.textMuted,
        marginTop: 1,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    prayerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    prayerTime: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
    },
    prayerTimeActive: {
        color: COLORS.primary
    },
    alertBtn: {
        width: 34,
        height: 34,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center'
    },
    alertBtnOn: {
        backgroundColor: COLORS.primarySoft
    },
    qazaCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        gap: SPACING.xs
    },
    qazaTitle: {
        ...TYPOGRAPHY.h3,
    },
    qazaGrid: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    qazaBox: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 2
    },
    qazaDivider: {
        width: 1,
        height: 28,
        backgroundColor: COLORS.borderSubtle
    },
    qazaBoxLabel: {
        ...TYPOGRAPHY.caption,
        fontSize: 11,
        paddingTop: 6,
        paddingBottom: 6,
        lineHeight: 14,
        includeFontPadding: false
    },
    qazaBoxValue: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        lineHeight: 16,
        color: COLORS.textPrimary,
        marginTop: 1,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    sourceFooter: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center',
        marginTop: SPACING.md
    }
});

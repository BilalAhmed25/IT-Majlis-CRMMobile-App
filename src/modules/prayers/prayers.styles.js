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
    header: {
        marginBottom: SPACING.lg
    },
    title: {
        ...TYPOGRAPHY.h1
    },
    subtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    cityWrap: {
        marginBottom: SPACING.lg
    },
    nextCard: {
        backgroundColor: '#0A3B27',
        borderRadius: 22,
        padding: SPACING.lg,
        marginBottom: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    nextLabel: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.78)'
    },
    nextName: {
        fontFamily: FONTS.bold,
        fontSize: 24,
        color: COLORS.textOnPrimary,
        marginTop: 2
    },
    nextCountdown: {
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: '#86EFAC',
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    nextTimeBox: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.14)'
    },
    nextTimeText: {
        fontFamily: FONTS.bold,
        fontSize: 16,
        color: COLORS.textOnPrimary,
        ...TYPOGRAPHY.tabular
    },
    listCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.xs
    },
    prayerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    prayerRowLast: {
        borderBottomWidth: 0
    },
    prayerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md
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
    prayerName: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textPrimary
    },
    prayerNameActive: {
        color: COLORS.primary
    },
    prayerSub: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        color: COLORS.textMuted
    },
    prayerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md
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
    }
});

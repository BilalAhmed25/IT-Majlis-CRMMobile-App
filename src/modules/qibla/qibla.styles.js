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
        marginTop: 2
    },
    cityCard: {
        marginBottom: SPACING.md,
        gap: SPACING.sm
    },
    gpsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm
    },
    gpsInfoCol: {
        flex: 1,
        gap: 0
    },
    gpsLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        lineHeight: 17,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    gpsSubLabel: {
        ...TYPOGRAPHY.caption,
        lineHeight: 15,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    gpsBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        paddingVertical: 4,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder
    },
    gpsBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.primary,
        includeFontPadding: false
    },
    compassCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.xl,
        alignItems: 'center',
        marginBottom: SPACING.lg
    },
    compassWrap: {
        width: 240,
        height: 240,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: SPACING.md,
        position: 'relative'
    },
    compassLayer: {
        position: 'absolute',
        width: 240,
        height: 240,
        alignItems: 'center',
        justifyContent: 'center'
    },
    alignedBadge: {
        backgroundColor: COLORS.successBg,
        borderColor: COLORS.successBorder
    },
    alignedBadgeText: {
        color: COLORS.successText
    },
    sensorNote: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center',
        marginTop: SPACING.sm
    },
    bearingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.xl,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        marginTop: SPACING.sm
    },
    bearingBadgeText: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: COLORS.primary,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    statsRow: {
        flexDirection: 'row',
        gap: SPACING.md
    },
    statBox: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md
    },
    statLabel: {
        ...TYPOGRAPHY.label
    },
    statValue: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        color: COLORS.textPrimary,
        marginTop: 4,
        ...TYPOGRAPHY.tabular
    },
    statHint: {
        ...TYPOGRAPHY.caption,
        marginTop: 2
    }
});

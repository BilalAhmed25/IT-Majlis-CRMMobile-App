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
        marginBottom: SPACING.lg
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
        marginVertical: SPACING.md
    },
    bearingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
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

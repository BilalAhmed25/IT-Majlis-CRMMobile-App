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
        marginBottom: SPACING.lg
    },
    headerBrandWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: SPACING.md
    },
    headerLogo: {
        width: 42,
        height: 42
    },
    headerTextCol: {
        flex: 1,
        paddingRight: SPACING.md
    },
    greetingLabel: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted
    },
    userName: {
        ...TYPOGRAPHY.h1,
        marginTop: 2
    },
    rolePillRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginTop: SPACING.xs
    },
    rolePill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder
    },
    rolePillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.primary
    },
    logoutBtn: {
        width: 40,
        height: 40,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    campusSelectWrap: {
        marginBottom: SPACING.lg
    },
    campusRow: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    campusChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    campusChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary
    },
    campusChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary
    },
    campusChipTextActive: {
        color: COLORS.textOnPrimary
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        marginTop: SPACING.xs
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3
    },
    sectionSubtitle: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    kpiGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.md,
        marginBottom: SPACING.xl
    },
    kpiCardWrap: {
        width: '48%'
    },
    kpiHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },
    kpiIconBox: {
        width: 34,
        height: 34,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center'
    },
    kpiIconBoxSuccess: {
        backgroundColor: COLORS.successBg
    },
    kpiIconBoxWarning: {
        backgroundColor: COLORS.warningBg
    },
    kpiIconBoxNeutral: {
        backgroundColor: COLORS.neutralBg
    },
    kpiValue: {
        ...TYPOGRAPHY.metric
    },
    kpiLabel: {
        ...TYPOGRAPHY.caption,
        marginTop: 4
    },
    activityList: {
        gap: SPACING.sm
    },
    activityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.md
    },
    activityLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    activityAvatar: {
        width: 38,
        height: 38,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    activityAvatarText: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: COLORS.textSecondary
    },
    activityTitle: {
        ...TYPOGRAPHY.bodyMedium
    },
    activityMeta: {
        ...TYPOGRAPHY.caption,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    statusPill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: RADII.pill,
        borderWidth: 1
    },
    statusPillSuccess: {
        backgroundColor: COLORS.successBg,
        borderColor: COLORS.successBorder
    },
    statusPillWarning: {
        backgroundColor: COLORS.warningBg,
        borderColor: COLORS.warningBorder
    },
    statusPillDanger: {
        backgroundColor: COLORS.dangerBg,
        borderColor: COLORS.dangerBorder
    },
    statusPillNeutral: {
        backgroundColor: COLORS.neutralBg,
        borderColor: COLORS.neutralBorder
    },
    statusTextSuccess: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.successText
    },
    statusTextWarning: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.warningText
    },
    statusTextDanger: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.dangerText
    },
    statusTextNeutral: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.neutralText
    },
    emptyCard: {
        alignItems: 'center',
        paddingVertical: SPACING.xl
    },
    emptyTitle: {
        ...TYPOGRAPHY.bodyMedium,
        marginTop: SPACING.sm
    },
    emptySubtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 4,
        textAlign: 'center'
    },
    skeletonGap: {
        marginTop: SPACING.sm
    }
});

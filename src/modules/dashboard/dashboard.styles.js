import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xxxl
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: SPACING.sm
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: SPACING.md
    },
    avatarBtn: {
        width: 44,
        height: 44,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 2,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    avatarImg: {
        width: '100%',
        height: '100%'
    },
    avatarInitials: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.primary
    },
    headerTextCol: {
        flex: 1
    },
    greetingTitle: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        lineHeight: 23,
        color: COLORS.textPrimary,
        letterSpacing: -0.2
    },
    greetingSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        lineHeight: 16,
        color: COLORS.textMuted
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs
    },
    iconActionBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.pill,
        alignItems: 'center',
        justifyContent: 'center'
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: RADII.pill,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        height: 42,
        gap: SPACING.sm,
        marginBottom: SPACING.md
    },
    searchInput: {
        flex: 1,
        fontFamily: FONTS.regular,
        fontSize: 14,
        color: COLORS.textPrimary,
        paddingVertical: 0
    },
    campusSelectWrap: {
        marginBottom: SPACING.md
    },
    heroCard: {
        backgroundColor: '#0A3B27',
        borderRadius: 24,
        padding: SPACING.lg,
        marginBottom: SPACING.xl,
        overflow: 'hidden',
        position: 'relative'
    },
    heroOrbOne: {
        position: 'absolute',
        top: -40,
        right: -30,
        width: 170,
        height: 170,
        borderRadius: 999,
        backgroundColor: 'rgba(16, 185, 129, 0.16)'
    },
    heroOrbTwo: {
        position: 'absolute',
        bottom: -55,
        left: -35,
        width: 140,
        height: 140,
        borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.05)'
    },
    heroTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },
    heroBrandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flex: 1
    },
    heroLogo: {
        width: 32,
        height: 32
    },
    heroTitle: {
        fontFamily: FONTS.bold,
        fontSize: 17,
        lineHeight: 22,
        color: COLORS.textOnPrimary
    },
    heroSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        lineHeight: 16,
        color: 'rgba(255, 255, 255, 0.78)'
    },
    heroArrowBtn: {
        width: 34,
        height: 34,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    heroMetricsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: SPACING.md
    },
    heroMetricCol: {
        flex: 1
    },
    heroMetricColRight: {
        flex: 1,
        alignItems: 'flex-end'
    },
    heroMetricLabel: {
        fontFamily: FONTS.regular,
        fontSize: 11,
        lineHeight: 15,
        color: 'rgba(255, 255, 255, 0.75)'
    },
    heroMetricValue: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        lineHeight: 26,
        color: COLORS.textOnPrimary,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    heroBottomRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between'
    },
    heroActionPill: {
        paddingHorizontal: SPACING.lg,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: '#051F14',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    heroActionText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.textOnPrimary
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },
    sectionTitle: {
        fontFamily: FONTS.bold,
        fontSize: 17,
        lineHeight: 22,
        color: COLORS.textPrimary
    },
    sectionActionText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    },
    sectionSubtitle: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    bentoTopRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginBottom: SPACING.sm
    },
    bentoFeaturedCard: {
        flex: 1,
        backgroundColor: '#E8F0EB',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#D6E4DC',
        padding: SPACING.md,
        justifyContent: 'space-between',
        minHeight: 176
    },
    featuredIconCircle: {
        width: 48,
        height: 48,
        borderRadius: RADII.pill,
        backgroundColor: '#0A3B27',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm
    },
    featuredTitle: {
        fontFamily: FONTS.bold,
        fontSize: 17,
        lineHeight: 22,
        color: COLORS.textPrimary
    },
    featuredSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        lineHeight: 16,
        color: COLORS.textSecondary,
        marginTop: 2
    },
    featuredFooterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: SPACING.md
    },
    featuredBadgeText: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: '#0A3B27',
        ...TYPOGRAPHY.tabular
    },
    bentoRightStack: {
        flex: 1,
        gap: SPACING.sm
    },
    bentoStackCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        justifyContent: 'space-between'
    },
    stackCardTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    stackIconCircleGold: {
        width: 34,
        height: 34,
        borderRadius: RADII.pill,
        backgroundColor: '#FEF3C7',
        alignItems: 'center',
        justifyContent: 'center'
    },
    stackIconCircleSlate: {
        width: 34,
        height: 34,
        borderRadius: RADII.pill,
        backgroundColor: '#E2E8F0',
        alignItems: 'center',
        justifyContent: 'center'
    },
    stackCardBottom: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.xs,
        marginTop: SPACING.sm
    },
    stackCardTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textPrimary
    },
    miniBarTrack: {
        width: 36,
        height: 5,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.neutralBg,
        overflow: 'hidden'
    },
    miniBarFillGold: {
        width: '65%',
        height: '100%',
        borderRadius: RADII.pill,
        backgroundColor: '#D97706'
    },
    miniBarFillSlate: {
        width: '50%',
        height: '100%',
        borderRadius: RADII.pill,
        backgroundColor: '#334155'
    },
    quickRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginBottom: SPACING.xl
    },
    quickTile: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingVertical: SPACING.md,
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center'
    },
    quickIconCircle: {
        width: 38,
        height: 38,
        borderRadius: RADII.pill,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6
    },
    quickTileLabel: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        lineHeight: 14,
        color: COLORS.textPrimary,
        textAlign: 'center'
    },
    morePlusText: {
        fontFamily: FONTS.medium,
        fontSize: 18,
        lineHeight: 20,
        color: COLORS.textSecondary,
        marginBottom: 2
    },
    searchGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
        marginBottom: SPACING.xl
    },
    searchModuleCard: {
        width: '31.5%',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xs,
        alignItems: 'center'
    },
    searchIconCircle: {
        width: 40,
        height: 40,
        borderRadius: RADII.pill,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6
    },
    activitySheet: {
        backgroundColor: COLORS.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.sm
    },
    activityList: {
        gap: 0
    },
    activityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.md,
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    activityRowLast: {
        borderBottomWidth: 0
    },
    activityLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    activityAvatarWrap: {
        position: 'relative',
        width: 42,
        height: 42
    },
    activityAvatar: {
        width: 42,
        height: 42,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    activityAvatarImg: {
        width: '100%',
        height: '100%'
    },
    activityAvatarText: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.primary
    },
    activityDot: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        width: 11,
        height: 11,
        borderRadius: RADII.pill,
        borderWidth: 2,
        borderColor: COLORS.surface
    },
    activityDotSuccess: {
        backgroundColor: '#16A34A'
    },
    activityDotWarning: {
        backgroundColor: '#D97706'
    },
    activityDotDanger: {
        backgroundColor: '#DC2626'
    },
    activityDotNeutral: {
        backgroundColor: '#667085'
    },
    activityTextCol: {
        flex: 1
    },
    activityTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        lineHeight: 19,
        color: COLORS.textPrimary
    },
    activityMeta: {
        ...TYPOGRAPHY.caption,
        marginTop: 1,
        ...TYPOGRAPHY.tabular
    },
    statusPill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADII.pill
    },
    statusPillSuccess: {
        backgroundColor: COLORS.successBg
    },
    statusPillWarning: {
        backgroundColor: COLORS.warningBg
    },
    statusPillDanger: {
        backgroundColor: COLORS.dangerBg
    },
    statusPillNeutral: {
        backgroundColor: COLORS.neutralBg
    },
    statusTextSuccess: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.successText,
        ...TYPOGRAPHY.tabular
    },
    statusTextWarning: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.warningText,
        ...TYPOGRAPHY.tabular
    },
    statusTextDanger: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.dangerText,
        ...TYPOGRAPHY.tabular
    },
    statusTextNeutral: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.neutralText,
        ...TYPOGRAPHY.tabular
    },
    emptyBox: {
        alignItems: 'center',
        paddingVertical: SPACING.lg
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

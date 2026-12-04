import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    headerBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.sm
    },
    headerTitle: {
        ...TYPOGRAPHY.h1
    },
    headerCount: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular,
        marginTop: 2
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    iconActionBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    primaryActionBtn: {
        height: 38,
        paddingHorizontal: SPACING.md,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6
    },
    primaryActionText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textOnPrimary
    },
    controlsRow: {
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        height: 44
    },
    searchIcon: {
        marginRight: SPACING.sm
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    clearBtn: {
        padding: 4
    },
    filterScroll: {
        maxHeight: 44,
        marginBottom: SPACING.sm
    },
    filterRow: {
        paddingHorizontal: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    filterChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    filterChipActive: {
        backgroundColor: COLORS.primarySoft,
        borderColor: COLORS.primaryBorder
    },
    filterChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary
    },
    filterChipTextActive: {
        color: COLORS.primary
    },
    listContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.xs,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.sm
    },
    gridRow: {
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    gridCardWrap: {
        flex: 1,
        maxWidth: '48.8%'
    },
    gridCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.md,
        alignItems: 'center'
    },
    gridAvatar: {
        width: 64,
        height: 64,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        marginBottom: SPACING.sm
    },
    leadAvatarImg: {
        width: '100%',
        height: '100%'
    },
    leadAvatarText: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        color: COLORS.primary
    },
    leadName: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        lineHeight: 20,
        color: COLORS.textPrimary,
        textAlign: 'center',
        includeFontPadding: false
    },
    leadSub: {
        ...TYPOGRAPHY.caption,
        fontSize: 12,
        lineHeight: 16,
        marginTop: 1,
        textAlign: 'center',
        includeFontPadding: false
    },
    gridFooter: {
        width: '100%',
        marginTop: 6,
        paddingTop: 6,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle,
        alignItems: 'center',
        gap: 2
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 2,
        gap: 4
    },
    metaText: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 16,
        color: COLORS.textMuted,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    statusPill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.successBg,
        borderWidth: 1,
        borderColor: COLORS.successBorder
    },
    statusPillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.successText
    },
    skeletonList: {
        paddingHorizontal: SPACING.lg,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: SPACING.sm,
        marginTop: SPACING.xs
    },
    skeletonGridCard: {
        width: '48.8%',
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.md,
        alignItems: 'center'
    },
    skeletonGap: {
        marginTop: SPACING.sm
    },
    skeletonGapSm: {
        marginTop: 5
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: SPACING.xxxl,
        paddingHorizontal: SPACING.xl
    },
    emptyTitle: {
        ...TYPOGRAPHY.h3,
        marginTop: SPACING.md
    },
    emptySub: {
        ...TYPOGRAPHY.body,
        textAlign: 'center',
        marginTop: SPACING.xs
    },
    detailSafeArea: {
        flex: 1,
        backgroundColor: '#053822'
    },
    detailScrollView: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    detailScroll: {
        paddingHorizontal: SPACING.lg,
        paddingTop: 0,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.md
    },
    detailTopBanner: {
        backgroundColor: '#053822',
        marginHorizontal: -SPACING.lg,
        paddingBottom: 68
    },
    detailTopBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.sm
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingRight: SPACING.md
    },
    backBtnLightText: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textOnPrimary
    },
    detailActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    headerCircleAction: {
        width: 36,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    dangerCircleAction: {
        width: 36,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(239, 68, 68, 0.22)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    detailIdentityCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.lg,
        alignItems: 'center',
        marginTop: -52
    },
    detailAvatar: {
        width: 140,
        height: 140,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 4,
        borderColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        marginTop: -62,
        marginBottom: SPACING.sm
    },
    detailAvatarImg: {
        width: '100%',
        height: '100%'
    },
    detailAvatarText: {
        fontFamily: FONTS.bold,
        fontSize: 36,
        color: COLORS.primary
    },
    detailName: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        lineHeight: 23,
        color: COLORS.textPrimary,
        textAlign: 'center',
        includeFontPadding: false
    },
    detailUrduName: {
        fontFamily: FONTS.semiBold,
        fontSize: 16,
        lineHeight: 22,
        color: COLORS.textSecondary,
        marginTop: 0,
        textAlign: 'center',
        includeFontPadding: false
    },
    detailInlineMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4
    },
    detailRegText: {
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: COLORS.textMuted,
        ...TYPOGRAPHY.tabular
    },
    detailStatusText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    },
    detailSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.sm
    },
    detailSectionTitle: {
        ...TYPOGRAPHY.h3
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    detailRowLast: {
        borderBottomWidth: 0,
        paddingBottom: 2
    },
    detailRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    detailLabel: {
        ...TYPOGRAPHY.caption,
    },
    detailValue: {
        ...TYPOGRAPHY.bodyMedium,
        ...TYPOGRAPHY.tabular,
        textAlign: 'right',
        flexShrink: 1,
        marginLeft: SPACING.md
    },
    contactActionsRow: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginTop: SPACING.xs
    },
    contactBtn: {
        flex: 1,
        height: 44,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm
    },
    contactBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textPrimary
    },
    segmentRow: {
        flexDirection: 'row',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.pill,
        padding: 4,
        gap: 4
    },
    segmentBtn: {
        flex: 1,
        height: 36,
        borderRadius: RADII.pill,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6
    },
    segmentBtnActive: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle
    },
    segmentText: {
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: COLORS.textMuted
    },
    segmentTextActive: {
        fontFamily: FONTS.semiBold,
        color: COLORS.primary
    },
    historyItemCard: {
        gap: SPACING.xs
    },
    historyTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    historyBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft
    },
    historyBadgeText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.primary
    },
    historyDate: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    historyChangeLine: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textPrimary,
        marginTop: 2
    },
    historyMetaText: {
        ...TYPOGRAPHY.caption
    },
    historyEmptyCard: {
        alignItems: 'center',
        paddingVertical: SPACING.xl,
        gap: SPACING.xs
    }
});

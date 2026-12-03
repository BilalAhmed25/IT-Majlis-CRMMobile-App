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
    leadCardTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    leadIdentity: {
        flex: 1
    },
    leadName: {
        ...TYPOGRAPHY.h3
    },
    leadSub: {
        ...TYPOGRAPHY.caption,
        marginTop: 2
    },
    regBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.xs,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder
    },
    regBadgeText: {
        fontFamily: FONTS.bold,
        fontSize: 11,
        color: COLORS.primary,
        ...TYPOGRAPHY.tabular
    },
    leadMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: SPACING.md,
        paddingTop: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },
    metaText: {
        ...TYPOGRAPHY.caption,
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
        gap: SPACING.sm,
        marginTop: SPACING.sm
    },
    skeletonGap: {
        marginTop: SPACING.sm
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
    detailTopBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingRight: SPACING.md
    },
    backBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    detailActions: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    dangerIconBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.md,
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        alignItems: 'center',
        justifyContent: 'center'
    },
    detailScroll: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.md
    },
    detailHeaderCard: {
        gap: SPACING.xs
    },
    detailHeaderTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.xs
    },
    detailName: {
        ...TYPOGRAPHY.h1
    },
    detailUrduName: {
        fontFamily: FONTS.semiBold,
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 2
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    detailRowLast: {
        borderBottomWidth: 0,
        paddingBottom: 0
    },
    detailLabel: {
        ...TYPOGRAPHY.caption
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
    }
});

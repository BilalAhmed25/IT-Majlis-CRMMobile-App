import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.canvas
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerTitle: {
        ...TYPOGRAPHY.h2
    },
    headerSubtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 1
    },
    primaryBtn: {
        height: 38,
        paddingHorizontal: SPACING.md,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6
    },
    primaryBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textOnPrimary,
        includeFontPadding: false
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.md
    },
    card: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.card,
        padding: SPACING.lg
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.md
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3,
        flex: 1
    },
    filterGrid: {
        gap: SPACING.sm
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.canvas,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        height: 44,
        gap: SPACING.sm
    },
    searchInput: {
        flex: 1,
        fontFamily: FONTS.regular,
        fontSize: 14,
        color: COLORS.textPrimary,
        paddingVertical: 0,
        includeFontPadding: false
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.xs,
        marginTop: SPACING.xs,
        marginBottom: SPACING.sm
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.canvas,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary
    },
    chipText: {
        fontFamily: FONTS.medium,
        fontSize: 12.5,
        color: COLORS.textSecondary,
        includeFontPadding: false
    },
    chipTextActive: {
        fontFamily: FONTS.semiBold,
        color: COLORS.textOnPrimary
    },
    listItemCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.card,
        padding: 14,
        gap: 10
    },
    itemTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    avatarBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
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
    itemTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    itemSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 12.5,
        color: COLORS.textSecondary,
        marginTop: 1,
        includeFontPadding: false
    },
    itemMeta: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        color: COLORS.textMuted,
        marginTop: 2,
        includeFontPadding: false
    },
    orderBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder
    },
    orderBadgeText: {
        fontFamily: FONTS.bold,
        fontSize: 11.5,
        color: COLORS.primary
    },
    badgeSuccess: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.successBg,
        borderWidth: 1,
        borderColor: COLORS.successBorder
    },
    badgeSuccessText: {
        fontFamily: FONTS.semiBold,
        fontSize: 10.5,
        lineHeight: 13,
        color: COLORS.successText,
        includeFontPadding: false
    },
    badgeWarning: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.warningBg,
        borderWidth: 1,
        borderColor: COLORS.warningBorder
    },
    badgeWarningText: {
        fontFamily: FONTS.semiBold,
        fontSize: 10.5,
        lineHeight: 13,
        color: COLORS.warningText,
        includeFontPadding: false
    },
    itemActionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle
    },
    actionGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6
    },
    smallBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.canvas,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    smallBtnPrimary: {
        backgroundColor: COLORS.primarySoft,
        borderColor: COLORS.primaryBorder
    },
    smallBtnDanger: {
        backgroundColor: COLORS.dangerBg,
        borderColor: COLORS.dangerBorder
    },
    smallBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11.5,
        lineHeight: 14,
        color: COLORS.textSecondary,
        includeFontPadding: false
    },
    smallBtnTextPrimary: {
        color: COLORS.primary
    },
    smallBtnTextDanger: {
        color: COLORS.dangerText
    },
    deniedCard: {
        margin: SPACING.lg,
        padding: SPACING.xxl,
        borderRadius: RADII.card,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        gap: SPACING.sm
    },
    emptyBox: {
        paddingVertical: SPACING.xxl,
        alignItems: 'center',
        gap: SPACING.xs
    },
    emptyTitle: {
        ...TYPOGRAPHY.h3
    },
    emptySubtitle: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center'
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(16, 24, 40, 0.45)',
        justifyContent: 'flex-end'
    },
    modalSheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: RADII.cardLg,
        borderTopRightRadius: RADII.cardLg,
        borderTopWidth: 1,
        borderColor: COLORS.border,
        maxHeight: '90%',
        paddingHorizontal: SPACING.lg,
        paddingTop: 14,
        paddingBottom: SPACING.lg
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle,
        marginBottom: SPACING.md
    },
    modalTitle: {
        ...TYPOGRAPHY.h2
    },
    formGap: {
        gap: 4
    },
    fieldLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
        marginBottom: 4,
        includeFontPadding: false
    },
    errorBanner: {
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.sm
    },
    errorBannerText: {
        fontFamily: FONTS.medium,
        fontSize: 12.5,
        color: COLORS.dangerText,
        includeFontPadding: false
    },
    modalFooter: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginTop: SPACING.md,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle
    },
    cancelBtn: {
        flex: 1,
        height: 42,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cancelBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textSecondary,
        includeFontPadding: false
    },
    submitBtn: {
        flex: 1.4,
        height: 42,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6
    },
    submitBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textOnPrimary,
        includeFontPadding: false
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 7,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    switchLabel: {
        fontFamily: FONTS.medium,
        fontSize: 13.5,
        color: COLORS.textPrimary,
        flex: 1,
        marginRight: SPACING.sm,
        includeFontPadding: false
    },
    switchDesc: {
        fontFamily: FONTS.regular,
        fontSize: 11.5,
        color: COLORS.textMuted,
        marginTop: 1,
        includeFontPadding: false
    }
});

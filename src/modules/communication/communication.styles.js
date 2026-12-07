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
        backgroundColor: COLORS.surface,
        gap: SPACING.sm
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
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerTitle: {
        ...TYPOGRAPHY.h2,
        fontSize: 19
    },
    headerSubtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 1
    },
    headerActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary
    },
    headerActionText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textOnPrimary,
        includeFontPadding: false
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.md
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
        gap: SPACING.sm
    },
    statsCard: {
        backgroundColor: '#053822',
        borderRadius: RADII.cardLg,
        padding: SPACING.md,
        gap: SPACING.sm
    },
    statsGrid: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    statBox: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: RADII.md,
        paddingVertical: 6,
        paddingHorizontal: SPACING.xs,
        alignItems: 'center'
    },
    statValue: {
        fontFamily: FONTS.bold,
        fontSize: 17,
        color: COLORS.textOnPrimary,
        ...TYPOGRAPHY.tabular
    },
    statLabel: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.78)',
        marginTop: 1
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        height: 44
    },
    searchInput: {
        flex: 1,
        height: '100%',
        paddingVertical: 0,
        textAlignVertical: 'center',
        includeFontPadding: false,
        fontFamily: FONTS.regular,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    filterRow: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    filterChip: {
        flex: 1,
        height: 30,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    filterChipActive: {
        backgroundColor: COLORS.primarySoft,
        borderColor: COLORS.primary
    },
    filterChipText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.textSecondary,
        includeFontPadding: false
    },
    filterChipTextActive: {
        color: COLORS.primary
    },
    itemCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
        gap: SPACING.xs
    },
    itemTopRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    itemTitle: {
        ...TYPOGRAPHY.h3,
        flex: 1
    },
    itemMeta: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    itemBody: {
        ...TYPOGRAPHY.body,
        fontSize: 13
    },
    itemBodyRtl: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        lineHeight: 22,
        color: COLORS.textPrimary,
        textAlign: 'right',
        writingDirection: 'rtl'
    },
    itemFooterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: SPACING.xs,
        marginTop: 2,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle,
        gap: SPACING.sm
    },
    statusTextSuccess: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.successText,
        includeFontPadding: false
    },
    statusTextWarning: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.warningText,
        includeFontPadding: false
    },
    statusTextDanger: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.dangerText,
        includeFontPadding: false
    },
    statusTextNeutral: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.textMuted,
        includeFontPadding: false
    },
    presetScroll: {
        gap: SPACING.xs
    },
    presetChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    presetChipText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    estimateBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    estimateText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary,
        ...TYPOGRAPHY.tabular
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    switchLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    fieldLabel: {
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        color: COLORS.textSecondary,
        marginBottom: 4
    },
    multilineInput: {
        minHeight: 110,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
        textAlignVertical: 'top',
        fontFamily: FONTS.regular,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    multilineInputRtl: {
        minHeight: 140,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
        textAlignVertical: 'top',
        textAlign: 'right',
        writingDirection: 'rtl',
        fontFamily: FONTS.medium,
        fontSize: 15,
        lineHeight: 24,
        color: COLORS.textPrimary
    },
    primaryBtn: {
        height: 48,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm
    },
    primaryBtnDisabled: {
        opacity: 0.65
    },
    primaryBtnText: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.textOnPrimary
    },
    secondaryBtn: {
        height: 44,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.md
    },
    secondaryBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    dangerBtn: {
        height: 44,
        borderRadius: RADII.md,
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.md
    },
    dangerBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.dangerText
    },
    varChipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6
    },
    varChip: {
        height: 26,
        paddingHorizontal: 10,
        paddingVertical: 0,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center'
    },
    varChipText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        lineHeight: 15,
        color: COLORS.primary,
        includeFontPadding: false
    },
    bannerError: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    bannerErrorText: {
        flex: 1,
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: COLORS.dangerText
    },
    bannerSuccess: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.successBg,
        borderWidth: 1,
        borderColor: COLORS.successBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    bannerSuccessText: {
        flex: 1,
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: COLORS.successText
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(16, 24, 40, 0.56)',
        justifyContent: 'flex-end'
    },
    modalSheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
        borderTopWidth: 1,
        borderColor: COLORS.border
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    modalTitle: {
        ...TYPOGRAPHY.h2,
        fontSize: 17
    },
    modalScroll: {
        padding: SPACING.lg,
        gap: SPACING.md,
        paddingBottom: SPACING.xxxl
    },
    modalActionsRow: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    flexOne: {
        flex: 1
    },
    recipientRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle,
        gap: SPACING.sm
    },
    recipientRowLast: {
        borderBottomWidth: 0
    },
    emptyBox: {
        alignItems: 'center',
        paddingVertical: SPACING.xxl,
        gap: SPACING.xs
    },
    emptyTitle: {
        ...TYPOGRAPHY.h3
    },
    emptySubtitle: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center'
    },
    deniedCard: {
        margin: SPACING.lg,
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.xl,
        alignItems: 'center',
        gap: SPACING.sm
    },
    skeletonGap: {
        marginTop: 6
    }
});

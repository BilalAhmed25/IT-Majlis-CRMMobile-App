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
        backgroundColor: COLORS.surface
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
        padding: SPACING.lg,
        gap: SPACING.md
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3
    },
    sectionTitleRtl: {
        ...TYPOGRAPHY.h3,
        lineHeight: 20,
        textAlign: 'right',
        writingDirection: 'rtl',
        includeFontPadding: false,
        paddingHorizontal: 2
    },
    dateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        paddingVertical: 12
    },
    dateBtnLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    dateBtnLabel: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted
    },
    dateBtnValue: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
    },
    lookupRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm
    },
    lookupInputWrap: {
        flex: 1
    },
    lookupBtn: {
        height: 52,
        paddingHorizontal: SPACING.md,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6
    },
    qrBtn: {
        width: 52,
        height: 52,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center'
    },
    lookupBtnDisabled: {
        opacity: 0.65
    },
    lookupBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textOnPrimary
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
    studentBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADII.card,
        padding: SPACING.md
    },
    studentAvatar: {
        width: 64,
        height: 80,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1.5,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    studentAvatarImg: {
        width: '100%',
        height: '100%'
    },
    studentAvatarInitials: {
        fontFamily: FONTS.bold,
        fontSize: 22,
        color: COLORS.primary
    },
    studentInfoCol: {
        flex: 1
    },
    studentName: {
        fontFamily: FONTS.bold,
        fontSize: 16,
        lineHeight: 20,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    studentUrduName: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.textSecondary,
        includeFontPadding: false,
        marginTop: 1
    },
    studentMeta: {
        ...TYPOGRAPHY.caption,
        color: COLORS.primary,
        marginTop: 3,
        ...TYPOGRAPHY.tabular
    },
    existingBadge: {
        alignSelf: 'flex-start',
        marginTop: 3
    },
    existingBadgeText: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.warningText
    },
    sectionHeaderRowRtl: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
        marginBottom: -20
    },
    questionRowRtl: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    questionIndexPill: {
        width: 26,
        height: 26,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center'
    },
    questionIndexText: {
        fontFamily: FONTS.bold,
        fontSize: 12,
        color: COLORS.primary,
        ...TYPOGRAPHY.tabular
    },
    questionTitleCol: {
        flex: 1
    },
    questionTitleTextRtl: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textPrimary,
        textAlign: 'right',
        writingDirection: 'rtl'
    },
    marksInputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },
    marksInput: {
        width: 48,
        height: 38,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        textAlign: 'center',
        textAlignVertical: 'center',
        paddingVertical: 0,
        includeFontPadding: false,
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
    },
    marksSlash: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textMuted
    },
    removeQBtn: {
        width: 32,
        height: 32,
        borderRadius: RADII.pill,
        alignItems: 'center',
        justifyContent: 'center'
    },
    addQBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: COLORS.primaryBorder,
        backgroundColor: COLORS.primarySoft
    },
    addQBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    },
    twoColRowRtl: {
        flexDirection: 'row-reverse',
        gap: SPACING.sm
    },
    halfCol: {
        flex: 1
    },
    rtlFieldWrap: {
        gap: 6
    },
    rtlFieldLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textSecondary,
        textAlign: 'right',
        writingDirection: 'rtl'
    },
    rtlFieldInput: {
        height: 46,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        paddingVertical: 0,
        textAlignVertical: 'center',
        includeFontPadding: false,
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textPrimary,
        textAlign: 'right',
        writingDirection: 'rtl'
    },
    switchRowRtl: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 4
    },
    switchLabelRtl: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary,
        textAlign: 'right',
        writingDirection: 'rtl'
    },
    summaryStripRtl: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md
    },
    summaryItem: {
        alignItems: 'center',
        flex: 1
    },
    summaryLabel: {
        ...TYPOGRAPHY.label,
        fontSize: 10
    },
    summaryValue: {
        fontFamily: FONTS.bold,
        fontSize: 17,
        color: COLORS.textPrimary,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    kaifiyatTextPass: {
        marginTop: 2,
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.successText
    },
    kaifiyatTextFail: {
        marginTop: 2,
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.dangerText
    },
    saveBtn: {
        height: 50,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm
    },
    saveBtnDisabled: {
        opacity: 0.65
    },
    saveBtnText: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.textOnPrimary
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
    evalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle,
        gap: SPACING.sm
    },
    evalRowLast: {
        borderBottomWidth: 0,
        paddingBottom: 0
    },
    evalLeft: {
        flex: 1,
        gap: 2
    },
    evalName: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    evalMeta: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    evalRight: {
        alignItems: 'flex-end',
        gap: 3
    },
    evalScore: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
    },
    emptyBox: {
        alignItems: 'center',
        paddingVertical: SPACING.xl,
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
    },
    scannerOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        justifyContent: 'center',
        paddingHorizontal: SPACING.lg
    },
    scannerCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border
    },
    scannerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    scannerTitle: {
        ...TYPOGRAPHY.h3
    },
    scannerCameraWrap: {
        height: 320,
        backgroundColor: '#000000',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center'
    },
    scannerCamera: {
        width: '100%',
        height: '100%'
    },
    scannerFrame: {
        position: 'absolute',
        width: 210,
        height: 210,
        borderWidth: 2,
        borderColor: '#86EFAC',
        borderRadius: RADII.card
    },
    scannerFooter: {
        padding: SPACING.md,
        alignItems: 'center'
    },
    scannerHint: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center'
    }
});

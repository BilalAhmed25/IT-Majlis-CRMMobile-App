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
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textOnPrimary
    },
    headerTitle: {
        ...TYPOGRAPHY.h2
    },
    headerSubtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 1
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
        padding: 14,
        gap: 10
    },
    bannerCard: {
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADII.card,
        padding: 12,
        gap: 6
    },
    bannerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    bannerTitle: {
        ...TYPOGRAPHY.h3,
        color: COLORS.primary,
        flex: 1
    },
    bannerText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textSecondary
    },
    tabRow: {
        flexDirection: 'row',
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        padding: 4,
        gap: 4
    },
    tabBtn: {
        flex: 1,
        height: 36,
        borderRadius: RADII.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6
    },
    tabBtnActive: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    tabBtnText: {
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        color: COLORS.textMuted
    },
    tabBtnTextActive: {
        color: COLORS.primary
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm
    },
    metricTile: {
        width: '48.5%',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        padding: 12,
        gap: 3
    },
    metricTileThird: {
        width: '31.5%',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        padding: 10,
        gap: 2
    },
    metricLabel: {
        ...TYPOGRAPHY.label,
        fontSize: 10.5
    },
    metricValue: {
        ...TYPOGRAPHY.metric,
        fontSize: 21,
        lineHeight: 25
    },
    metricSub: {
        ...TYPOGRAPHY.caption,
        fontSize: 11
    },
    toolbarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    navGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.canvas,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        padding: 3,
        gap: 2
    },
    navIconBtn: {
        width: 30,
        height: 30,
        borderRadius: RADII.xs,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.surface
    },
    navTodayBtn: {
        paddingHorizontal: 10,
        height: 30,
        borderRadius: RADII.xs,
        alignItems: 'center',
        justifyContent: 'center'
    },
    navTodayText: {
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        color: COLORS.textPrimary
    },
    dateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 48,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md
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
        ...TYPOGRAPHY.bodyMedium,
        fontFamily: FONTS.semiBold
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
        gap: 6
    },
    chip: {
        paddingHorizontal: 11,
        paddingVertical: 6,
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
        ...TYPOGRAPHY.caption,
        fontSize: 12,
        color: COLORS.textSecondary
    },
    chipTextActive: {
        fontFamily: FONTS.semiBold,
        color: COLORS.textOnPrimary
    },
    weekdaysRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    weekdayCell: {
        width: '14.285%',
        paddingVertical: 6,
        alignItems: 'center'
    },
    weekdayText: {
        ...TYPOGRAPHY.label,
        fontSize: 10
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap'
    },
    calendarCell: {
        width: '14.285%'
    },
    tableCellRightBorder: {
        borderRightWidth: 1,
        borderRightColor: COLORS.borderSubtle
    },
    tableCellBottomBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    calendarTile: {
        minHeight: 52,
        paddingVertical: 6,
        paddingHorizontal: 3,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    calendarTileSelected: {
        backgroundColor: COLORS.primarySoft
    },
    calendarDayNum: {
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        fontSize: 11.5,
        color: COLORS.textPrimary
    },
    calendarDayToday: {
        color: COLORS.primary,
        fontFamily: FONTS.bold
    },
    calendarMiniPill: {
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 5,
        width: '100%',
        alignItems: 'center'
    },
    calendarMiniText: {
        fontFamily: FONTS.semiBold,
        fontSize: 9.5,
        lineHeight: 11,
        includeFontPadding: false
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
        width: 42,
        height: 42,
        borderRadius: 21,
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
        fontSize: 14,
        color: COLORS.primary,
        includeFontPadding: false
    },
    itemTitle: {
        ...TYPOGRAPHY.h3
    },
    itemSubtitle: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textSecondary,
        marginTop: 2
    },
    itemMeta: {
        ...TYPOGRAPHY.caption,
        fontSize: 11.5,
        marginTop: 2
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        borderWidth: 1
    },
    statusBadgeText: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        lineHeight: 14,
        includeFontPadding: false
    },
    kvGrid: {
        flexDirection: 'row',
        gap: 8
    },
    kvBox: {
        flex: 1,
        backgroundColor: COLORS.canvas,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        borderRadius: RADII.sm,
        paddingVertical: 7,
        paddingHorizontal: 9
    },
    kvLabel: {
        ...TYPOGRAPHY.label,
        fontSize: 9.5
    },
    kvValue: {
        ...TYPOGRAPHY.bodyMedium,
        fontSize: 13,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    itemActionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderSubtle,
        gap: 8
    },
    actionGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        flexWrap: 'wrap'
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
    smallBtnWarning: {
        backgroundColor: COLORS.warningBg,
        borderColor: COLORS.warningBorder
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
    smallBtnTextWarning: {
        color: COLORS.warningText
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3,
        flex: 1
    },
    progressTrack: {
        height: 6,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        borderRadius: RADII.pill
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
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    detailLabel: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textMuted
    },
    detailValue: {
        ...TYPOGRAPHY.bodyMedium,
        fontSize: 13
    },
    punchPillRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 6
    },
    punchPill: {
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border
    },
    punchPillText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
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
        ...TYPOGRAPHY.caption,
        color: COLORS.dangerText
    },
    feedbackBanner: {
        borderRadius: RADII.md,
        borderWidth: 1,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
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
        ...TYPOGRAPHY.bodyMedium,
        fontFamily: FONTS.semiBold,
        color: COLORS.textSecondary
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
    submitBtnDanger: {
        backgroundColor: COLORS.dangerText
    },
    submitBtnText: {
        ...TYPOGRAPHY.bodyMedium,
        fontFamily: FONTS.semiBold,
        color: COLORS.textOnPrimary
    },
    fieldLabel: {
        ...TYPOGRAPHY.caption,
        fontFamily: FONTS.semiBold,
        color: COLORS.textSecondary,
        marginTop: 2,
        marginBottom: 4
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: 10,
        marginBottom: 10
    },
    switchLabel: {
        ...TYPOGRAPHY.bodyMedium,
        fontSize: 13.5
    },
    switchDesc: {
        ...TYPOGRAPHY.caption,
        fontSize: 11.5
    },
    colorBar: {
        width: 5,
        alignSelf: 'stretch',
        borderRadius: RADII.pill
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4
    }
});

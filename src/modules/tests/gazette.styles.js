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
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.sm
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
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
    monthBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 6
    },
    monthArrowBtn: {
        width: 34,
        height: 34,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    monthLabelCol: {
        alignItems: 'center'
    },
    monthLabelEn: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    monthLabelUr: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.primary,
        includeFontPadding: false
    },
    statsCard: {
        backgroundColor: '#053822',
        borderRadius: RADII.cardLg,
        padding: 10,
        gap: 6
    },
    statsHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm
    },
    statsTitle: {
        fontFamily: FONTS.bold,
        fontSize: 16,
        color: COLORS.textOnPrimary,
        flex: 1
    },
    statsSubtitle: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.8)'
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
        alignItems: 'center',
        justifyContent: 'center'
    },
    statValue: {
        fontFamily: FONTS.bold,
        fontSize: 16,
        lineHeight: 19,
        includeFontPadding: false,
        color: COLORS.textOnPrimary,
        ...TYPOGRAPHY.tabular
    },
    statLabel: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        lineHeight: 13,
        includeFontPadding: false,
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
        height: 28,
        paddingVertical: 0,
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
    rosterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    rosterRowLast: {
        borderBottomWidth: 0,
        paddingBottom: 0
    },
    rosterAvatar: {
        width: 48,
        height: 60,
        borderRadius: RADII.sm,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    rosterAvatarImg: {
        width: '100%',
        height: '100%'
    },
    rosterAvatarInitials: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.primary
    },
    rosterInfoCol: {
        flex: 1,
        gap: 2
    },
    rosterName: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    rosterMeta: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    rosterScoreCol: {
        alignItems: 'flex-end',
        gap: 2
    },
    rosterScore: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.textPrimary,
        ...TYPOGRAPHY.tabular
    },
    rosterPct: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        color: COLORS.textMuted,
        ...TYPOGRAPHY.tabular
    },
    kaifiyatPass: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: COLORS.successText,
        includeFontPadding: false
    },
    kaifiyatFail: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: COLORS.dangerText,
        includeFontPadding: false
    },
    kaifiyatAbsent: {
        fontFamily: FONTS.bold,
        fontSize: 13,
        color: COLORS.warningText,
        includeFontPadding: false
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(16, 24, 40, 0.56)',
        justifyContent: 'flex-end'
    },
    modalSheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '88%',
        borderTopWidth: 1,
        borderColor: COLORS.border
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
        ...TYPOGRAPHY.h2,
        fontSize: 17
    },
    modalScroll: {
        gap: SPACING.md,
        paddingBottom: SPACING.lg
    },
    modalStudentBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADII.card,
        padding: SPACING.md
    },
    modalAvatar: {
        width: 60,
        height: 75,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1.5,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    modalStudentInfo: {
        flex: 1,
        gap: 2
    },
    modalStudentName: {
        fontFamily: FONTS.bold,
        fontSize: 16,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    modalStudentMeta: {
        ...TYPOGRAPHY.caption,
        color: COLORS.primary,
        ...TYPOGRAPHY.tabular
    },
    modalMetaGrid: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    modalMetaBox: {
        flex: 1,
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.sm,
        alignItems: 'center'
    },
    modalMetaLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        color: COLORS.textMuted,
        includeFontPadding: false
    },
    modalMetaValue: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.textPrimary,
        marginTop: 2,
        ...TYPOGRAPHY.tabular
    },
    modalSectionTitle: {
        ...TYPOGRAPHY.h3
    },
    modalQuestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.borderSubtle,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    modalQuestionTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    modalQuestionScore: {
        fontFamily: FONTS.bold,
        fontSize: 14,
        color: COLORS.primary,
        ...TYPOGRAPHY.tabular
    },
    modalSummaryStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md
    },
    modalSummaryItem: {
        flex: 1,
        alignItems: 'center'
    },
    modalRemarksBox: {
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md
    },
    modalRemarksText: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textPrimary,
        marginTop: 4
    }
});

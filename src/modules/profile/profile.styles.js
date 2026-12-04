import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.primary
    },
    flexOne: {
        flex: 1
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xl,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    headerCircleBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerEditBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerSpacer: {
        width: 38
    },
    headerTitle: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        color: COLORS.textOnPrimary,
        letterSpacing: -0.2
    },
    sheet: {
        flex: 1,
        backgroundColor: COLORS.canvas,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        overflow: 'hidden'
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.xxxl
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: SPACING.lg
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: SPACING.md
    },
    avatarCircle: {
        width: 104,
        height: 104,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    avatarImage: {
        width: '100%',
        height: '100%'
    },
    avatarText: {
        fontFamily: FONTS.bold,
        fontSize: 34,
        color: COLORS.primary
    },
    avatarOnlineDot: {
        position: 'absolute',
        right: 4,
        bottom: 4,
        width: 18,
        height: 18,
        borderRadius: RADII.pill,
        backgroundColor: '#16A34A',
        borderWidth: 2.5,
        borderColor: COLORS.surface
    },
    avatarBadgeBtn: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        width: 28,
        height: 28,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 2,
        borderColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center'
    },
    profileName: {
        fontFamily: FONTS.bold,
        fontSize: 22,
        lineHeight: 28,
        color: COLORS.textPrimary,
        letterSpacing: -0.3,
        textAlign: 'center'
    },
    profileSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.textMuted,
        marginTop: 2,
        textAlign: 'center'
    },
    menuCard: {
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: 20,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md
    },
    sectionLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        color: COLORS.textMuted,
        marginTop: SPACING.xs,
        marginBottom: 4
    },
    sectionLabelSpaced: {
        marginTop: SPACING.lg,
        marginBottom: SPACING.xs
    },
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    menuRowAction: {
        paddingVertical: 14
    },
    menuRowLast: {
        borderBottomWidth: 0
    },
    menuRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1,
        paddingRight: SPACING.sm
    },
    menuIconWrap: {
        width: 24,
        alignItems: 'center',
        justifyContent: 'center'
    },
    menuTextWrap: {
        flex: 1
    },
    infoRowLabel: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 16,
        color: COLORS.textMuted
    },
    infoRowValue: {
        fontFamily: FONTS.medium,
        fontSize: 15,
        lineHeight: 20,
        color: COLORS.textPrimary,
        marginTop: 1,
        ...TYPOGRAPHY.tabular
    },
    menuLabel: {
        fontFamily: FONTS.medium,
        fontSize: 15,
        lineHeight: 20,
        color: COLORS.textPrimary
    },
    menuLabelDanger: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        lineHeight: 20,
        color: COLORS.dangerText
    },
    formCard: {
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: 20,
        padding: SPACING.lg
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
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md
    },
    bannerErrorText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.dangerText,
        flex: 1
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
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.md
    },
    bannerSuccessText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.successText,
        flex: 1
    },
    formActionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        marginTop: SPACING.sm
    },
    cancelPillBtn: {
        flex: 1,
        height: 46,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cancelPillText: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textSecondary
    },
    savePillBtn: {
        flex: 1,
        height: 46,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.xs
    },
    savePillBtnDisabled: {
        opacity: 0.65
    },
    savePillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textOnPrimary
    },
    eyeBtn: {
        padding: SPACING.xs
    }
});

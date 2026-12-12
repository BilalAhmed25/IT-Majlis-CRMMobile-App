import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.primary
    },
    heroArea: {
        paddingTop: SPACING.md,
        paddingBottom: SPACING.xxl,
        paddingHorizontal: SPACING.xl,
        alignItems: 'center',
        justifyContent: 'center'
    },
    heroHeaderTitle: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        color: COLORS.textOnPrimary,
        marginBottom: SPACING.xl
    },
    brandLogo: {
        width: 112,
        height: 112,
        marginBottom: SPACING.sm
    },
    brandName: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        letterSpacing: -0.3,
        color: COLORS.textOnPrimary
    },
    sheetContainer: {
        flex: 1,
        backgroundColor: COLORS.canvas,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        overflow: 'hidden'
    },
    keyboardView: {
        flex: 1
    },
    sheetScrollContent: {
        flexGrow: 1,
        paddingHorizontal: SPACING.xxl,
        paddingTop: SPACING.xxxl,
        paddingBottom: SPACING.xxl
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.lg
    },
    errorText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.dangerText,
        flex: 1
    },
    fieldsStack: {
        gap: SPACING.lg,
        marginBottom: SPACING.md
    },
    forgotLinkRow: {
        alignItems: 'flex-end',
        marginBottom: SPACING.xxl
    },
    forgotLinkText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    },
    heroTopNav: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        marginBottom: SPACING.xl
    },
    heroBackBtn: {
        position: 'absolute',
        left: 0,
        padding: SPACING.xs
    },
    heroHeaderTitleNoMargin: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        color: COLORS.textOnPrimary
    },
    successBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.successBg,
        borderWidth: 1,
        borderColor: COLORS.successBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.lg
    },
    successText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.successText,
        flex: 1
    },
    secondaryButton: {
        height: 46,
        borderRadius: RADII.pill,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.md
    },
    secondaryButtonText: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textSecondary
    },
    eyeButton: {
        padding: SPACING.xs
    },
    submitButton: {
        height: 52,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm
    },
    submitButtonDisabled: {
        opacity: 0.65
    },
    submitButtonText: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textOnPrimary
    },
    quickToolsSection: {
        marginTop: 'auto',
        paddingTop: SPACING.xxl
    },
    quickToolsRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    quickToolItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.sm
    },
    quickToolItemPressed: {
        opacity: 0.65
    },
    quickToolsVerticalDivider: {
        width: 1,
        height: 44,
        backgroundColor: COLORS.border
    },
    quickToolIconWrap: {
        width: 46,
        height: 46,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm
    },
    quickToolTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 13.5,
        lineHeight: 17,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    quickToolSubtitle: {
        fontFamily: FONTS.regular,
        fontSize: 11.5,
        lineHeight: 14,
        color: COLORS.textMuted,
        marginTop: 2,
        includeFontPadding: false
    },
    footerContainer: {
        marginTop: 'auto',
        paddingTop: SPACING.xxl,
        alignItems: 'center'
    },
    footerText: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: 'center'
    }
});

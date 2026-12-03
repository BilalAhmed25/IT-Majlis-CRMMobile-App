import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    keyboardView: {
        flex: 1
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.xxl
    },
    brandHeader: {
        alignItems: 'center',
        marginBottom: SPACING.xxl
    },
    brandLogo: {
        width: 150,
        height: 150,
        marginBottom: SPACING.xxl
    },
    brandTitle: {
        ...TYPOGRAPHY.h1,
        textAlign: 'center'
    },
    brandSubtitle: {
        ...TYPOGRAPHY.body,
        color: COLORS.textMuted,
        marginTop: SPACING.xs,
        textAlign: 'center'
    },
    formCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.cardLg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.xl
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
    fieldGroup: {
        marginBottom: SPACING.lg
    },
    fieldLabel: {
        ...TYPOGRAPHY.label,
        marginBottom: SPACING.xs
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surfaceMuted,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        height: 48
    },
    inputWrapFocused: {
        borderColor: COLORS.borderFocus,
        backgroundColor: COLORS.surface
    },
    inputIcon: {
        marginRight: SPACING.sm
    },
    textInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.textPrimary,
        fontWeight: '500',
        ...TYPOGRAPHY.tabular
    },
    eyeButton: {
        padding: SPACING.xs
    },
    submitButton: {
        height: 50,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        marginTop: SPACING.sm
    },
    submitButtonDisabled: {
        opacity: 0.65
    },
    submitButtonText: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textOnPrimary
    },
    footerNote: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center',
        marginTop: SPACING.xl
    }
});

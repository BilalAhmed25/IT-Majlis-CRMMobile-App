import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 10
    },
    wrapperNoMargin: {
        marginBottom: 0
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 54,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md
    },
    containerFocused: {
        borderColor: COLORS.borderFocus,
        backgroundColor: COLORS.surface
    },
    containerUnderline: {
        backgroundColor: 'transparent',
        borderWidth: 0,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        borderRadius: 0,
        paddingHorizontal: 0
    },
    containerUnderlineFocused: {
        borderBottomWidth: 1.5,
        borderBottomColor: COLORS.borderFocus
    },
    containerDisabled: {
        backgroundColor: COLORS.surfaceMuted,
        opacity: 0.7
    },
    iconWrap: {
        marginRight: SPACING.sm,
        alignItems: 'center',
        justifyContent: 'center'
    },
    inputArea: {
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        position: 'relative'
    },
    floatingLabel: {
        position: 'absolute',
        left: 0,
        fontFamily: FONTS.medium,
        includeFontPadding: false
    },
    input: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textPrimary,
        paddingTop: 18,
        paddingBottom: 4,
        paddingHorizontal: 0,
        margin: 0,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    rightWrap: {
        marginLeft: SPACING.sm,
        alignItems: 'center',
        justifyContent: 'center'
    }
});

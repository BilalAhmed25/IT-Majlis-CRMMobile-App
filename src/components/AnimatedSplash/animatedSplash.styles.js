import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: COLORS.canvas,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.xxl
    },
    logoImage: {
        width: 108,
        height: 108,
        marginBottom: SPACING.xl
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: SPACING.xs
    },
    titleBrand: {
        fontFamily: FONTS.bold,
        fontSize: 24,
        letterSpacing: -0.4,
        color: COLORS.textPrimary
    },
    titleAccent: {
        fontFamily: FONTS.bold,
        fontSize: 24,
        letterSpacing: -0.4,
        color: COLORS.primary
    },
    progressTrack: {
        width: 128,
        height: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.border,
        overflow: 'hidden',
        marginTop: SPACING.xl
    },
    progressFill: {
        height: '100%',
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary
    }
});

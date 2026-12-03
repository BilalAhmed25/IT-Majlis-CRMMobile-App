import { StyleSheet } from 'react-native';
import { COLORS, RADII, SPACING } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg
    },
    cardCompact: {
        padding: SPACING.md,
        borderRadius: RADII.md
    }
});

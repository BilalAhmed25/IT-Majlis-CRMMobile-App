import { StyleSheet } from 'react-native';
import { COLORS, RADII } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    box: {
        backgroundColor: COLORS.skeletonBase,
        borderRadius: RADII.sm,
        overflow: 'hidden'
    }
});

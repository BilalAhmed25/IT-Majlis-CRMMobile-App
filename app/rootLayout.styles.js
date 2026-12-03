import { StyleSheet } from 'react-native';
import { COLORS } from '../src/theme/theme.styles';

export const styles = StyleSheet.create({
    gestureRoot: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    bootContainer: {
        flex: 1,
        backgroundColor: COLORS.canvas,
        padding: 20,
        justifyContent: 'center',
        gap: 12
    }
});

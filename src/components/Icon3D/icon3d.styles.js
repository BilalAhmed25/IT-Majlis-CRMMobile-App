import { StyleSheet } from 'react-native';

export const ICON3D_SIZE = 54;
export const ICON3D_DEPTH = 5;
export const ICON3D_FACE = ICON3D_SIZE - ICON3D_DEPTH;

export const styles = StyleSheet.create({
    wrap: {
        width: ICON3D_SIZE,
        height: ICON3D_SIZE,
        position: 'relative'
    },
    iconOverlay: {
        position: 'absolute',
        top: 0,
        left: 2,
        width: ICON3D_FACE,
        height: ICON3D_FACE,
        alignItems: 'center',
        justifyContent: 'center'
    }
});

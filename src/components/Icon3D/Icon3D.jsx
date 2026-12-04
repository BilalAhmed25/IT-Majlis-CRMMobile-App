import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from 'react-native-svg';
import { styles, ICON3D_SIZE, ICON3D_DEPTH, ICON3D_FACE } from './icon3d.styles';

/**
 * Tactile 3D extruded squircle icon rendered with SVG gradients and specular highlight.
 */
export function Icon3D({
    icon: IconComponent,
    palette = { top: '#008748', bottom: '#006837', rim: '#004D28' },
    iconSize = 23,
    gradientId = 'icon3d'
}) {
    const radius = Math.round(ICON3D_FACE * 0.3);
    const safeId = String(gradientId).replace(/[^a-zA-Z0-9_-]/g, '');

    return (
        <View style={styles.wrap}>
            <Svg width={ICON3D_SIZE} height={ICON3D_SIZE} viewBox={`0 0 ${ICON3D_SIZE} ${ICON3D_SIZE}`}>
                <Defs>
                    <LinearGradient id={`grad-${safeId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor={palette.top} />
                        <Stop offset="100%" stopColor={palette.bottom} />
                    </LinearGradient>
                    <LinearGradient id={`gloss-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
                        <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
                    </LinearGradient>
                </Defs>

                <Rect
                    x={2}
                    y={ICON3D_DEPTH}
                    width={ICON3D_FACE}
                    height={ICON3D_FACE}
                    rx={radius}
                    ry={radius}
                    fill={palette.rim}
                />

                <Rect
                    x={2}
                    y={0}
                    width={ICON3D_FACE}
                    height={ICON3D_FACE}
                    rx={radius}
                    ry={radius}
                    fill={`url(#grad-${safeId})`}
                />

                <Path
                    d={`M ${2 + radius} 1.5 H ${2 + ICON3D_FACE - radius} A ${radius - 1.5} ${radius - 1.5} 0 0 1 ${2 + ICON3D_FACE - 1.5} ${radius} V ${ICON3D_FACE * 0.44} Q ${ICON3D_SIZE * 0.5} ${ICON3D_FACE * 0.56} 3.5 ${ICON3D_FACE * 0.44} V ${radius} A ${radius - 1.5} ${radius - 1.5} 0 0 1 ${2 + radius} 1.5 Z`}
                    fill={`url(#gloss-${safeId})`}
                />
            </Svg>

            {IconComponent && (
                <View style={styles.iconOverlay}>
                    <IconComponent size={iconSize} color="#FFFFFF" strokeWidth={2.2} />
                </View>
            )}
        </View>
    );
}

export default Icon3D;

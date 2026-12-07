import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FAF7F1'
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.xxl
    },
    topSection: {
        gap: SPACING.sm,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10
    },
    title: {
        ...TYPOGRAPHY.h1,
        fontSize: 24
    },
    subtitle: {
        ...TYPOGRAPHY.caption,
        marginTop: 1
    },
    gpsPillBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADII.pill,
        backgroundColor: '#F3ECE0',
        borderWidth: 1,
        borderColor: '#E5D5BE'
    },
    gpsPillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: '#9A5B1A',
        includeFontPadding: false
    },
    locationStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.md,
        paddingVertical: 8,
        borderRadius: RADII.md,
        backgroundColor: '#F4EFE6',
        borderWidth: 1,
        borderColor: '#E8DEC9'
    },
    locationLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flex: 1
    },
    locationText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textPrimary,
        flex: 1
    },
    coordsText: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        color: COLORS.textMuted,
        ...TYPOGRAPHY.tabular
    },
    fallbackWrap: {
        marginTop: SPACING.xs
    },
    centerStage: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.sm
    },
    compassWrap: {
        width: 280,
        height: 296,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
    },
    topNotchWrap: {
        position: 'absolute',
        top: 0,
        alignSelf: 'center',
        zIndex: 10
    },
    pulseHalo: {
        position: 'absolute',
        top: 20,
        width: 256,
        height: 256,
        borderRadius: RADII.pill,
        borderWidth: 2.5,
        borderColor: '#E68A3E',
        backgroundColor: 'rgba(230, 138, 62, 0.08)'
    },
    compassLayer: {
        position: 'absolute',
        top: 12,
        width: 272,
        height: 272,
        alignItems: 'center',
        justifyContent: 'center'
    },
    kaabaBadge: {
        position: 'absolute',
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        borderWidth: 1.5,
        borderColor: '#E5D5BE',
        alignItems: 'center',
        justifyContent: 'center'
    },
    kaabaBadgeImg: {
        width: 24,
        height: 24
    },
    angleReadout: {
        fontFamily: FONTS.bold,
        fontSize: 32,
        lineHeight: 38,
        color: COLORS.textPrimary,
        marginTop: SPACING.sm,
        ...TYPOGRAPHY.tabular
    },
    angleSubtitle: {
        fontFamily: FONTS.medium,
        fontSize: 13,
        color: COLORS.textMuted,
        marginTop: 2
    },
    instructionPill: {
        marginTop: SPACING.md,
        paddingHorizontal: SPACING.xl,
        paddingVertical: 10,
        borderRadius: RADII.pill,
        backgroundColor: '#F5EDE0',
        borderWidth: 1,
        borderColor: '#EADBC5'
    },
    instructionPillAligned: {
        backgroundColor: COLORS.primarySoft,
        borderColor: COLORS.primaryBorder
    },
    instructionText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: '#9A5B1A',
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    instructionTextAligned: {
        color: COLORS.primary
    },
    fadedLocationText: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        color: 'rgba(16, 24, 40, 0.45)',
        textAlign: 'center',
        marginTop: SPACING.sm,
        ...TYPOGRAPHY.tabular
    },
    statsRow: {
        flexDirection: 'row',
        gap: SPACING.md
    },
    statBox: {
        flex: 1,
        backgroundColor: '#F5EFE4',
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: '#E8DEC9',
        padding: SPACING.md
    },
    statLabel: {
        ...TYPOGRAPHY.label,
        color: '#8C6B43'
    },
    statValue: {
        fontFamily: FONTS.bold,
        fontSize: 18,
        color: COLORS.textPrimary,
        marginTop: 3,
        ...TYPOGRAPHY.tabular
    },
    statHint: {
        ...TYPOGRAPHY.caption,
        marginTop: 1
    }
});

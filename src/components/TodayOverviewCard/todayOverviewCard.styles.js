import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    card: {
        borderRadius: 24,
        backgroundColor: '#053822',
        minHeight: 185,
        overflow: 'hidden',
        position: 'relative',
        marginBottom: SPACING.xl
    },
    darbarImageWrap: {
        position: 'absolute',
        top: -20,
        right: -18,
        width: 245,
        height: 155,
        zIndex: 0,
        overflow: 'hidden'
    },
    darbarImage: {
        width: '100%',
        height: '100%'
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.xl,
        zIndex: 1
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md
    },
    brandGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    logo: {
        width: 40,
        height: 40
    },
    titleCol: {
        flex: 1
    },
    title: {
        fontFamily: FONTS.bold,
        fontSize: 19,
        lineHeight: 24,
        color: COLORS.textOnPrimary,
        letterSpacing: -0.2
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2
    },
    dateText: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 16,
        color: 'rgba(255, 255, 255, 0.86)',
        ...TYPOGRAPHY.tabular
    },
    arrowCircleBtn: {
        width: 38,
        height: 38,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.28)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    bodyRow: {
        flexDirection: 'row',
        alignItems: 'stretch'
    },
    leftCol: {
        flex: 1.15,
        gap: SPACING.md
    },
    statRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm
    },
    statIconWrap: {
        paddingTop: 2
    },
    statTextCol: {
        flex: 1
    },
    statLabel: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 16,
        color: 'rgba(255, 255, 255, 0.82)'
    },
    valueProgressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginTop: 2
    },
    statValue: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        lineHeight: 25,
        color: COLORS.textOnPrimary,
        ...TYPOGRAPHY.tabular
    },
    progressTrack: {
        width: 56,
        height: 6,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        borderRadius: RADII.pill,
        backgroundColor: '#4ADE80'
    },
    verticalDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        marginHorizontal: SPACING.md,
        marginVertical: 4
    },
    rightCol: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
    },
    studentsBlock: {
        alignItems: 'flex-end'
    },
    studentsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },
    studentsLabel: {
        fontFamily: FONTS.medium,
        fontSize: 12,
        lineHeight: 16,
        color: 'rgba(255, 255, 255, 0.82)'
    },
    studentsValue: {
        fontFamily: FONTS.bold,
        fontSize: 20,
        lineHeight: 25,
        color: COLORS.textOnPrimary,
        marginTop: 2,
        textAlign: 'right',
        ...TYPOGRAPHY.tabular
    },
    actionPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.36)',
        marginTop: SPACING.md
    },
    actionPillText: {
        fontFamily: FONTS.semiBold,
        fontSize: 12,
        color: COLORS.textOnPrimary
    }
});

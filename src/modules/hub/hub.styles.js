import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl
    },
    pageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.lg
    },
    pageTitle: {
        ...TYPOGRAPHY.h1
    },
    pageSub: {
        ...TYPOGRAPHY.caption,
        marginTop: 2
    },
    profileShortcut: {
        width: 40,
        height: 40,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center'
    },
    groupBlock: {
        marginBottom: SPACING.xl
    },
    groupTitle: {
        ...TYPOGRAPHY.label,
        marginBottom: SPACING.sm,
        paddingHorizontal: 2
    },
    groupList: {
        gap: SPACING.sm
    },
    moduleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.md
    },
    moduleLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        flex: 1
    },
    moduleIconBox: {
        width: 38,
        height: 38,
        borderRadius: RADII.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center'
    },
    moduleIconBoxMuted: {
        backgroundColor: COLORS.surfaceMuted,
        borderColor: COLORS.border
    },
    moduleTextCol: {
        flex: 1
    },
    moduleTitle: {
        ...TYPOGRAPHY.bodyMedium
    },
    moduleDesc: {
        ...TYPOGRAPHY.caption,
        marginTop: 2
    },
    readyBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.successBg,
        borderWidth: 1,
        borderColor: COLORS.successBorder
    },
    readyBadgeText: {
        fontFamily: FONTS.semiBold,
        fontSize: 10,
        color: COLORS.successText
    },
    pendingBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.neutralBg,
        borderWidth: 1,
        borderColor: COLORS.neutralBorder
    },
    pendingBadgeText: {
        fontFamily: FONTS.medium,
        fontSize: 10,
        color: COLORS.textMuted
    }
});

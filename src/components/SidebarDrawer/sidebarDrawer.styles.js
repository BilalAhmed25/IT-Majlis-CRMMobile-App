import { StyleSheet, Dimensions } from 'react-native';
import { COLORS, FONTS, RADII, SPACING } from '../../theme/theme.styles';

const SCREEN_WIDTH = Dimensions.get('window').width;
export const DRAWER_WIDTH = Math.min(296, Math.round(SCREEN_WIDTH * 0.8));

export const styles = StyleSheet.create({
    overlayRoot: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: 'rgba(224, 212, 180, 0.78)'
    },
    drawer: {
        width: DRAWER_WIDTH,
        height: '100%',
        backgroundColor: COLORS.surface,
        borderTopRightRadius: 24,
        borderBottomRightRadius: 24,
        borderRightWidth: 1,
        borderRightColor: COLORS.border,
        overflow: 'hidden'
    },
    outsideArea: {
        flex: 1,
        height: '100%'
    },
    drawerHeader: {
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.md,
        paddingBottom: 4
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: 16,
        paddingHorizontal: SPACING.md,
        paddingVertical: 10
    },
    userAvatar: {
        width: 42,
        height: 42,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    userAvatarImg: {
        width: '100%',
        height: '100%'
    },
    userAvatarText: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        color: COLORS.primary
    },
    userInfo: {
        flex: 1
    },
    userName: {
        fontFamily: FONTS.bold,
        fontSize: 15,
        lineHeight: 19,
        color: COLORS.textPrimary
    },
    userRole: {
        fontFamily: FONTS.regular,
        fontSize: 12,
        lineHeight: 15,
        color: COLORS.textMuted
    },
    menuScroll: {
        flex: 1
    },
    menuScrollContent: {
        paddingTop: 10,
        paddingBottom: 36,
        paddingHorizontal: 0
    },
    groupHeaderStrip: {
        borderColor: COLORS.borderSubtle,
        borderTopWidth: 1,
        // backgroundColor: COLORS.neutralBg,
        paddingHorizontal: SPACING.lg,
        paddingTop: 12,
        marginTop: 16
    },
    groupLabel: {
        fontFamily: FONTS.semiBold,
        fontSize: 11,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: COLORS.textMuted
    },
    menuItem: {
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.lg,
        paddingVertical: 10
    },
    activeBar: {
        position: 'absolute',
        left: 0,
        top: 8,
        bottom: 8,
        width: 4,
        borderTopRightRadius: 4,
        borderBottomRightRadius: 4,
        backgroundColor: COLORS.primary
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        flex: 1
    },
    menuItemLabel: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        lineHeight: 19,
        color: COLORS.textPrimary,
        flex: 1
    },
    menuItemLabelActive: {
        fontFamily: FONTS.semiBold,
        color: COLORS.primary
    },
    logoutDivider: {
        height: 1,
        backgroundColor: COLORS.borderSubtle,
        marginTop: 12,
        marginBottom: 6,
        marginHorizontal: SPACING.lg
    },
    menuItemLabelDanger: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        lineHeight: 19,
        color: COLORS.dangerText
    }
});

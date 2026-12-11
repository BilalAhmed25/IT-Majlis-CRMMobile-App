import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 10
    },
    wrapperNoMargin: {
        marginBottom: 0
    },
    trigger: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 54,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md
    },
    triggerOpen: {
        borderColor: COLORS.borderFocus
    },
    iconWrap: {
        marginRight: SPACING.sm,
        alignItems: 'center',
        justifyContent: 'center'
    },
    valueArea: {
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        position: 'relative'
    },
    floatingLabel: {
        position: 'absolute',
        left: 0,
        fontFamily: FONTS.medium,
        includeFontPadding: false
    },
    valueText: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textPrimary,
        paddingTop: 16,
        includeFontPadding: false,
        ...TYPOGRAPHY.tabular
    },
    chevronWrap: {
        marginLeft: SPACING.sm
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(16, 24, 40, 0.35)',
        justifyContent: 'flex-end'
    },
    sheetCard: {
        backgroundColor: COLORS.canvas,
        borderTopLeftRadius: RADII.cardLg,
        borderTopRightRadius: RADII.cardLg,
        borderTopWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.xl,
        maxHeight: '70%'
    },
    sheetHandle: {
        width: 36,
        height: 4,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.border,
        alignSelf: 'center',
        marginBottom: 10
    },
    sheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10
    },
    sheetTitle: {
        ...TYPOGRAPHY.h3
    },
    closeBtn: {
        padding: SPACING.xs
    },
    optionsList: {
        gap: SPACING.xs
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.md,
        paddingVertical: 11,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderColor: 'transparent'
    },
    optionRowActive: {
        backgroundColor: COLORS.primarySoft,
        borderColor: COLORS.primaryBorder
    },
    optionLabel: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textPrimary,
        includeFontPadding: false
    },
    optionLabelActive: {
        fontFamily: FONTS.semiBold,
        color: COLORS.primary
    }
});

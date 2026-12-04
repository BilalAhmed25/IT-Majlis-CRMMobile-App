import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADII, SPACING, TYPOGRAPHY } from '../../theme/theme.styles';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.canvas
    },
    flexOne: {
        flex: 1
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderSubtle
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center'
    },
    titleCol: {
        flex: 1,
        paddingHorizontal: SPACING.md
    },
    title: {
        ...TYPOGRAPHY.h3
    },
    subtitle: {
        ...TYPOGRAPHY.caption,
        ...TYPOGRAPHY.tabular
    },
    saveHeaderBtn: {
        paddingHorizontal: SPACING.md,
        height: 36,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6
    },
    saveHeaderBtnDisabled: {
        opacity: 0.65
    },
    saveHeaderText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.textOnPrimary
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl,
        gap: SPACING.lg
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.dangerBg,
        borderWidth: 1,
        borderColor: COLORS.dangerBorder,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm
    },
    errorText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.dangerText,
        flex: 1
    },
    sectionCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.md
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3
    },
    submitBtn: {
        height: 48,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm
    },
    submitBtnDisabled: {
        opacity: 0.65
    },
    submitBtnText: {
        fontFamily: FONTS.semiBold,
        fontSize: 15,
        color: COLORS.textOnPrimary
    },
    photoPreviewBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        backgroundColor: COLORS.primarySoft,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADII.md,
        padding: SPACING.md
    },
    photoThumb: {
        width: 64,
        height: 64,
        borderRadius: RADII.md,
        backgroundColor: COLORS.surface
    },
    photoInfo: {
        flex: 1
    },
    photoTitle: {
        fontFamily: FONTS.semiBold,
        fontSize: 14,
        color: COLORS.textPrimary
    },
    photoHint: {
        ...TYPOGRAPHY.caption,
        marginTop: 2
    },
    photoRemoveBtn: {
        width: 34,
        height: 34,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center'
    },
    photoPickRow: {
        flexDirection: 'row',
        gap: SPACING.sm
    },
    photoPickBtn: {
        flex: 1,
        height: 46,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: COLORS.primaryBorder,
        backgroundColor: COLORS.primarySoft,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.xs
    },
    photoPickText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    },
    dateTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 54,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADII.md,
        paddingHorizontal: SPACING.md,
        marginBottom: SPACING.md,
        gap: SPACING.sm
    },
    dateTextWrap: {
        flex: 1,
        justifyContent: 'center'
    },
    dateLabel: {
        fontFamily: FONTS.medium,
        fontSize: 11,
        color: COLORS.textMuted
    },
    dateValue: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textPrimary,
        marginTop: 1,
        ...TYPOGRAPHY.tabular
    },
    datePlaceholder: {
        fontFamily: FONTS.medium,
        fontSize: 14,
        color: COLORS.textMuted
    },
    iosPickerBox: {
        backgroundColor: COLORS.surfaceMuted,
        borderRadius: RADII.md,
        padding: SPACING.sm,
        marginBottom: SPACING.md
    },
    iosPickerDoneBtn: {
        alignSelf: 'flex-end',
        paddingHorizontal: SPACING.md,
        paddingVertical: 6
    },
    iosPickerDoneText: {
        fontFamily: FONTS.semiBold,
        fontSize: 13,
        color: COLORS.primary
    }
});

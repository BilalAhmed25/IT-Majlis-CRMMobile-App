import React from 'react';
import { View, Text, Image } from 'react-native';
import { Users, GraduationCap, UserCheck, Clock } from 'lucide-react-native';
import itMajlisLogo from '../../../assets/it-majlis-logo.png';
import darbarBg from '../../../assets/darbar-bg.jpg';
import { styles } from './todayOverviewCard.styles';

export function TodayOverviewCard({
    dateLabel,
    presentCount = 0,
    totalEmployees = 0,
    totalStudents = 0,
    showStaffStats = true,
    showStudentStats = true,
    myPresentDays = 0,
    myWorkingDays = 0,
    myLateDays = 0,
    isLoading = false
}) {
    const leftNumerator = showStaffStats ? presentCount : myPresentDays;
    const leftDenominator = showStaffStats ? totalEmployees : myWorkingDays;
    const ratio =
        leftDenominator > 0
            ? Math.min(100, Math.max(8, Math.round((leftNumerator / leftDenominator) * 100)))
            : 0;
    const LeftIcon = showStaffStats ? Users : UserCheck;
    const RightIcon = showStudentStats ? GraduationCap : Clock;

    return (
        <View style={styles.card}>
            <View style={styles.darbarImageWrap} pointerEvents="none">
                <Image source={darbarBg} style={styles.darbarImage} resizeMode="cover" />
            </View>

            <View style={styles.content}>
                <View style={styles.topRow}>
                    <View style={styles.brandGroup}>
                        <Image
                            source={itMajlisLogo}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <View style={styles.titleCol}>
                            <Text style={styles.title}>Today Overview</Text>
                            <View style={styles.dateRow}>
                                <Text style={styles.dateText}>{dateLabel}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.bodyRow}>
                    <View style={styles.leftCol}>
                        <View style={styles.statRow}>
                            <View style={styles.statIconWrap}>
                                <LeftIcon size={19} color="#86EFAC" />
                            </View>
                            <View style={styles.statTextCol}>
                                <Text style={styles.statLabel}>
                                    {showStaffStats ? 'Staff Present' : 'My Attendance'}
                                </Text>
                                <View style={styles.valueProgressRow}>
                                    <Text style={styles.statValue}>
                                        {isLoading ? '—' : `${leftNumerator} / ${leftDenominator}`}
                                    </Text>
                                    {!isLoading && leftDenominator > 0 && (
                                        <View style={styles.progressTrack}>
                                            <View
                                                style={[
                                                    styles.progressFill,
                                                    { width: `${ratio}%` }
                                                ]}
                                            />
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={styles.verticalDivider} />

                    <View style={styles.rightCol}>
                        <View style={styles.studentsBlock}>
                            <View style={styles.studentsHeader}>
                                <RightIcon size={17} color="#86EFAC" />
                                <Text style={styles.studentsLabel} numberOfLines={1}>
                                    {showStudentStats ? 'Enrolled Students' : 'My Lates'}
                                </Text>
                            </View>
                            <Text style={styles.studentsValue}>
                                {isLoading ? '—' : showStudentStats ? totalStudents : myLateDays}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
}

export default TodayOverviewCard;

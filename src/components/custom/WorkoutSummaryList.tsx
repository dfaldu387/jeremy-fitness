import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '@context/ThemeContext';
import { Colors, Fonts } from '@styles';
import { AppIcons } from '@components/shared';
import { CompletedWorkoutSession } from '@customHooks/useWorkoutSessionManager';

interface WorkoutSummaryListProps {
  workouts: CompletedWorkoutSession[];
  onWorkoutPress?: (workout: CompletedWorkoutSession) => void;
}

const WorkoutSummaryList: React.FC<WorkoutSummaryListProps> = ({
  workouts,
  onWorkoutPress,
}) => {
  const { mode } = useTheme();

  // Theme colors
  const cardBg = mode === 'light' ? '#FFFFFF' : 'rgba(31, 41, 55, 0.80)';
  const cardBorder = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.50)';
  const textColor = mode === 'light' ? '#1F2937' : Colors.white;
  const subtextColor = mode === 'light' ? '#6B7280' : '#9CA3AF';
  const statBg = mode === 'light' ? '#F3F4F6' : 'rgba(17, 24, 39, 0.50)';

  // Format duration (seconds to MM:SS or HH:MM:SS)
  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return '--:--';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Format distance (meters to km)
  const formatDistance = (meters: number): string => {
    if (!meters || meters <= 0) return '--';
    return (meters / 1000).toFixed(2);
  };

  // Format time ago
  const formatTimeAgo = (isoString: string): string => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  // Get gradient colors based on exercise category
  const getGradientColors = (category: string): string[] => {
    switch (category?.toLowerCase()) {
      case 'running':
        return ['#10B981', '#059669'];
      case 'cycling':
        return ['#3B82F6', '#2563EB'];
      case 'walking':
        return ['#8B5CF6', '#7C3AED'];
      case 'strength':
        return ['#EF4444', '#DC2626'];
      case 'yoga':
        return ['#EC4899', '#DB2777'];
      default:
        return ['#6B7280', '#4B5563'];
    }
  };

  // Get icon for exercise
  type IconType = 'MaterialIcons' | 'MaterialCommunityIcons' | 'FontAwesome' | 'Feather' | 'Ionicons' | 'AntDesign';
  const getExerciseIcon = (name: string): { name: string; type: IconType } => {
    const nameLower = name?.toLowerCase() || '';
    if (nameLower.includes('run')) return { name: 'directions-run', type: 'MaterialIcons' };
    if (nameLower.includes('cycle') || nameLower.includes('bike')) return { name: 'directions-bike', type: 'MaterialIcons' };
    if (nameLower.includes('walk')) return { name: 'directions-walk', type: 'MaterialIcons' };
    if (nameLower.includes('swim')) return { name: 'pool', type: 'MaterialIcons' };
    if (nameLower.includes('yoga')) return { name: 'self-improvement', type: 'MaterialIcons' };
    return { name: 'fitness-center', type: 'MaterialIcons' };
  };

  const renderWorkoutItem = ({ item, index }: { item: CompletedWorkoutSession; index: number }) => {
    const gradient = getGradientColors(item.exerciseCategory);
    const icon = getExerciseIcon(item.exerciseName);

    return (
      <TouchableOpacity
        style={[styles.workoutCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
        onPress={() => onWorkoutPress?.(item)}
        activeOpacity={0.7}
      >
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <AppIcons name={icon.name} type={icon.type} size={20} color={Colors.white} />
            </View>
            <View style={styles.headerText}>
              <Text style={[styles.exerciseName, { color: textColor }]}>
                {item.exerciseName}
              </Text>
              <Text style={[styles.timeAgo, { color: subtextColor }]}>
                {formatTimeAgo(item.createdAt)}
              </Text>
            </View>
          </View>
          <View style={[styles.indexBadge, { backgroundColor: gradient[0] + '20' }]}>
            <Text style={[styles.indexText, { color: gradient[0] }]}>#{index + 1}</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Duration */}
          <View style={[styles.statItem, { backgroundColor: statBg }]}>
            <AppIcons name="timer" type="MaterialIcons" size={16} color="#6C5CE7" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {formatDuration(item.metrics.duration)}
            </Text>
            <Text style={[styles.statLabel, { color: subtextColor }]}>Duration</Text>
          </View>

          {/* Distance */}
          <View style={[styles.statItem, { backgroundColor: statBg }]}>
            <AppIcons name="map-marker-distance" type="MaterialCommunityIcons" size={16} color="#00B894" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {formatDistance(item.metrics.distance)} km
            </Text>
            <Text style={[styles.statLabel, { color: subtextColor }]}>Distance</Text>
          </View>

          {/* Calories */}
          <View style={[styles.statItem, { backgroundColor: statBg }]}>
            <AppIcons name="local-fire-department" type="MaterialIcons" size={16} color="#FF6B6B" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {item.metrics.calories || '--'}
            </Text>
            <Text style={[styles.statLabel, { color: subtextColor }]}>kcal</Text>
          </View>

          {/* Heart Rate */}
          <View style={[styles.statItem, { backgroundColor: statBg }]}>
            <AppIcons name="heartbeat" type="FontAwesome" size={14} color="#E84393" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {item.metrics.heartRate || '--'}
            </Text>
            <Text style={[styles.statLabel, { color: subtextColor }]}>bpm</Text>
          </View>
        </View>

        {/* Additional Stats Row */}
        <View style={styles.additionalStats}>
          {/* Steps */}
          <View style={styles.additionalStatItem}>
            <AppIcons name="shoe-print" type="MaterialCommunityIcons" size={12} color={subtextColor} />
            <Text style={[styles.additionalStatText, { color: subtextColor }]}>
              {item.metrics.steps || 0} steps
            </Text>
          </View>

          {/* Cadence */}
          <View style={styles.additionalStatItem}>
            <AppIcons name="speedometer" type="MaterialCommunityIcons" size={12} color={subtextColor} />
            <Text style={[styles.additionalStatText, { color: subtextColor }]}>
              {item.metrics.cadence || 0} spm
            </Text>
          </View>

          {/* Elevation */}
          <View style={styles.additionalStatItem}>
            <AppIcons name="trending-up" type="Feather" size={12} color={subtextColor} />
            <Text style={[styles.additionalStatText, { color: subtextColor }]}>
              {Math.round(item.metrics.elevation || 0)}m
            </Text>
          </View>

          {/* HR Zone */}
          <View style={styles.additionalStatItem}>
            <AppIcons name="activity" type="Feather" size={12} color={subtextColor} />
            <Text style={[styles.additionalStatText, { color: subtextColor }]}>
              Zone {item.metrics.heartRateZone || '-'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <AppIcons name="fitness-center" type="MaterialIcons" size={48} color={subtextColor} />
      <Text style={[styles.emptyTitle, { color: textColor }]}>No Workouts Yet</Text>
      <Text style={[styles.emptySubtitle, { color: subtextColor }]}>
        Complete a workout to see it here
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.listHeader}>
      <Text style={[styles.listTitle, { color: textColor }]}>Workout History</Text>
      <Text style={[styles.listSubtitle, { color: subtextColor }]}>
        {workouts.length} workout{workouts.length !== 1 ? 's' : ''} completed
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      <FlatList
        data={workouts}
        renderItem={renderWorkoutItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: moderateScale(20),
  },
  listHeader: {
    marginBottom: moderateScale(16),
    paddingHorizontal: moderateScale(4),
  },
  listTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(4),
  },
  listSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  listContent: {
    paddingBottom: moderateScale(20),
  },
  workoutCard: {
    borderRadius: moderateScale(16),
    borderWidth: 1,
    padding: moderateScale(16),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerText: {
    marginLeft: moderateScale(12),
  },
  exerciseName: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(2),
  },
  timeAgo: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  indexBadge: {
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12),
  },
  indexText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterBold,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(12),
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: moderateScale(10),
    marginHorizontal: moderateScale(3),
    borderRadius: moderateScale(10),
  },
  statValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
    marginTop: moderateScale(4),
  },
  statLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.InterMidum,
    marginTop: moderateScale(2),
  },
  additionalStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  additionalStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  additionalStatText: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.InterMidum,
  },
  separator: {
    height: moderateScale(12),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(40),
  },
  emptyTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.InterBold,
    marginTop: moderateScale(16),
  },
  emptySubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    marginTop: moderateScale(4),
  },
});

export default WorkoutSummaryList;

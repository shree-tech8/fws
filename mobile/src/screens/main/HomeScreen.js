import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Card,
  FAB,
  Avatar,
  Button,
  ProgressBar,
  Chip,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/apiService';
import { colors, spacing, fontSizes, fonts, borderRadius, shadows } from '../../styles/theme';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await apiService.users.getDashboard();
      if (response.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getTodayStats = () => {
    // Mock data - would come from API
    return {
      workoutsCompleted: 1,
      caloriesBurned: 350,
      waterIntake: { consumed: 1500, target: 2000 },
      steps: 8532,
    };
  };

  const todayStats = getTodayStats();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.greetingSection}>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{user?.firstName || 'User'}!</Text>
            </View>
            
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color={colors.text} />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>

          <Text style={styles.motivationalText}>
            Ready to crush your fitness goals today? 💪
          </Text>
        </View>

        {/* Quick Stats Cards */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.statsScroll}
          >
            {/* Workouts Card */}
            <Card style={[styles.statCard, { backgroundColor: colors.gradients.workout[0] }]}>
              <Card.Content style={styles.statCardContent}>
                <Ionicons name="fitness-outline" size={32} color="#FFFFFF" />
                <Text style={styles.statNumber}>{todayStats.workoutsCompleted}</Text>
                <Text style={styles.statLabel}>Workouts</Text>
              </Card.Content>
            </Card>

            {/* Calories Card */}
            <Card style={[styles.statCard, { backgroundColor: colors.gradients.secondary[0] }]}>
              <Card.Content style={styles.statCardContent}>
                <Ionicons name="flame-outline" size={32} color="#FFFFFF" />
                <Text style={styles.statNumber}>{todayStats.caloriesBurned}</Text>
                <Text style={styles.statLabel}>Calories</Text>
              </Card.Content>
            </Card>

            {/* Water Card */}
            <Card style={[styles.statCard, { backgroundColor: colors.info }]}>
              <Card.Content style={styles.statCardContent}>
                <Ionicons name="water-outline" size={32} color="#FFFFFF" />
                <Text style={styles.statNumber}>
                  {Math.round((todayStats.waterIntake.consumed / todayStats.waterIntake.target) * 100)}%
                </Text>
                <Text style={styles.statLabel}>Water Goal</Text>
              </Card.Content>
            </Card>

            {/* Steps Card */}
            <Card style={[styles.statCard, { backgroundColor: colors.success }]}>
              <Card.Content style={styles.statCardContent}>
                <Ionicons name="walk-outline" size={32} color="#FFFFFF" />
                <Text style={styles.statNumber}>{todayStats.steps.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Steps</Text>
              </Card.Content>
            </Card>
          </ScrollView>
        </View>

        {/* Progress Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          
          <Card style={styles.progressCard}>
            <Card.Content>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Weight Goal</Text>
                <Chip mode="outlined" compact>
                  {user?.fitnessGoal?.replace('_', ' ') || 'Maintenance'}
                </Chip>
              </View>
              
              <View style={styles.progressContent}>
                <Text style={styles.progressText}>
                  Current: {user?.currentWeight?.value || 70} {user?.currentWeight?.unit || 'kg'}
                </Text>
                <Text style={styles.progressText}>
                  Target: {user?.targetWeight?.value || 65} {user?.targetWeight?.unit || 'kg'}
                </Text>
              </View>
              
              <ProgressBar 
                progress={0.6} 
                color={colors.primary}
                style={styles.progressBar}
              />
              <Text style={styles.progressPercentage}>60% Complete</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Workouts')}
            >
              <LinearGradient
                colors={colors.gradients.workout}
                style={styles.actionGradient}
              >
                <Ionicons name="fitness" size={24} color="#FFFFFF" />
                <Text style={styles.actionText}>Start Workout</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Diet')}
            >
              <LinearGradient
                colors={colors.gradients.diet}
                style={styles.actionGradient}
              >
                <Ionicons name="restaurant" size={24} color="#FFFFFF" />
                <Text style={styles.actionText}>Log Meal</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Progress')}
            >
              <LinearGradient
                colors={colors.gradients.progress}
                style={styles.actionGradient}
              >
                <Ionicons name="analytics" size={24} color="#FFFFFF" />
                <Text style={styles.actionText}>Track Progress</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Chatbot')}
            >
              <LinearGradient
                colors={[colors.accent, colors.accentDark]}
                style={styles.actionGradient}
              >
                <Ionicons name="chatbubble" size={24} color="#FFFFFF" />
                <Text style={styles.actionText}>Ask Assistant</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          
          <Card style={styles.activityCard}>
            <Card.Content>
              <View style={styles.activityItem}>
                <Avatar.Icon 
                  size={40} 
                  icon="trophy" 
                  style={{ backgroundColor: colors.warning }}
                />
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>Achievement Unlocked!</Text>
                  <Text style={styles.activitySubtitle}>Completed 5 workouts this week</Text>
                </View>
                <Text style={styles.activityTime}>2h ago</Text>
              </View>
              
              <View style={styles.activityItem}>
                <Avatar.Icon 
                  size={40} 
                  icon="target" 
                  style={{ backgroundColor: colors.success }}
                />
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>Goal Progress</Text>
                  <Text style={styles.activitySubtitle}>Lost 2kg this month!</Text>
                </View>
                <Text style={styles.activityTime}>1d ago</Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        icon="add"
        style={styles.fab}
        onPress={() => {
          // Show action menu or navigate to quick action
          navigation.navigate('Workouts');
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  greetingSection: {
    flex: 1,
  },
  greeting: {
    fontSize: fontSizes.md,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: fontSizes.xxl,
    fontFamily: fonts.headingBold,
    color: colors.text,
  },
  notificationButton: {
    position: 'relative',
    padding: spacing.sm,
  },
  notificationBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: fontSizes.xs,
    fontFamily: fonts.bold,
  },
  motivationalText: {
    fontSize: fontSizes.md,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  statsContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSizes.xl,
    fontFamily: fonts.headingBold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  statsScroll: {
    marginHorizontal: -spacing.sm,
  },
  statCard: {
    width: 120,
    marginHorizontal: spacing.sm,
    borderRadius: borderRadius.lg,
    elevation: 4,
  },
  statCardContent: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  statNumber: {
    fontSize: fontSizes.xxl,
    fontFamily: fonts.headingBold,
    color: '#FFFFFF',
    marginVertical: spacing.xs,
  },
  statLabel: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  progressCard: {
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: fontSizes.lg,
    fontFamily: fonts.headingMedium,
    color: colors.text,
  },
  progressContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  progressText: {
    fontSize: fontSizes.md,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: spacing.xs,
  },
  progressPercentage: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.medium,
    color: colors.primary,
    textAlign: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - spacing.md * 3) / 2,
    marginBottom: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.medium,
  },
  actionGradient: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    borderRadius: borderRadius.lg,
  },
  actionText: {
    fontSize: fontSizes.md,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  activityCard: {
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  activityTitle: {
    fontSize: fontSizes.md,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  activitySubtitle: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  activityTime: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.regular,
    color: colors.textLight,
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  bottomSpacing: {
    height: 100,
  },
});

export default HomeScreen;

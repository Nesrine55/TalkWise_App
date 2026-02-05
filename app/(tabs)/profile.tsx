import { StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { db } from '@/services/firebaseConfig';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

interface UserData {
  userId: string;
  name: string;
  username: string;
  avatar: string;
  email?: string;
  memberSince: string;
}

interface UserStats {
  messagesImproved: number;
  gamesCompleted: number;
  achievements: number;
  currentStreak: number;
  empathyLevel: string;
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // TODO: Replace with actual user ID from authentication
  const currentUserId = 'user123'; // Placeholder

  // Fetch user data and stats from Firestore with real-time updates
  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Fetch user profile data
        const userDocRef = doc(db, 'users', currentUserId);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData);
        } else {
          // Create default user document if it doesn't exist
          const defaultUserData: UserData = {
            userId: currentUserId,
            name: 'Hikma User',
            username: '@hikma_user',
            avatar: '👤',
            memberSince: new Date().toISOString(),
          };
          await setDoc(userDocRef, defaultUserData);
          setUserData(defaultUserData);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        Alert.alert('Error', 'Failed to load user profile.');
      }
    };

    // Subscribe to user stats with real-time updates
    const userStatsRef = doc(db, 'userStats', currentUserId);
    const unsubscribe = onSnapshot(
      userStatsRef,
      async (docSnapshot) => {
        if (docSnapshot.exists()) {
          const stats = docSnapshot.data() as UserStats;
          setUserStats(stats);
        } else {
          // Initialize default stats if they don't exist
          const defaultStats: UserStats = {
            messagesImproved: 0,
            gamesCompleted: 0,
            achievements: 0,
            currentStreak: 0,
            empathyLevel: 'Beginner',
          };
          await setDoc(userStatsRef, {
            ...defaultStats,
            userId: currentUserId,
            createdAt: new Date().toISOString(),
          });
          setUserStats(defaultStats);
        }
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching user stats:', error);
        setIsLoading(false);
      }
    );

    loadUserData();

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [currentUserId]);

  // Calculate empathy level based on stats
  const getEmpathyLevel = (stats: UserStats): string => {
    const totalPoints = stats.messagesImproved + (stats.gamesCompleted * 2) + (stats.achievements * 3);
    if (totalPoints >= 100) return 'Expert';
    if (totalPoints >= 50) return 'Advanced';
    if (totalPoints >= 20) return 'Intermediate';
    return 'Beginner';
  };

  const handleSettings = () => {
    Alert.alert('Settings', 'Settings feature coming soon!');
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: () => {
            // TODO: Implement actual logout logic with authentication
            console.log('Logged out');
            Alert.alert('Logged Out', 'You have been logged out successfully.');
          }
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B9BFF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!userData || !userStats) {
    return (
      <View style={styles.errorContainer}>
        <FontAwesome name="exclamation-circle" size={60} color="#FF6B6B" />
        <Text style={styles.errorText}>Failed to load profile</Text>
      </View>
    );
  }

  const stats = [
    {
      icon: 'edit',
      color: '#FF8B94',
      label: 'Messages Improved',
      value: userStats.messagesImproved,
    },
    {
      icon: 'gamepad',
      color: '#6B9BFF',
      label: 'Games Completed',
      value: userStats.gamesCompleted,
    },
    {
      icon: 'trophy',
      color: '#FFD56B',
      label: 'Achievements',
      value: userStats.achievements,
    },
  ];

  const memberSinceDate = new Date(userData.memberSince).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const currentEmpathyLevel = getEmpathyLevel(userStats);

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarEmoji}>{userData.avatar}</Text>
          </View>
          <Text style={styles.name}>{userData.name}</Text>
          <Text style={styles.username}>{userData.username}</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
                <FontAwesome name={stat.icon as any} size={24} color="#fff" />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <FontAwesome name="cog" size={20} color="#6B9BFF" />
            <Text style={styles.settingsButtonText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <FontAwesome name="sign-out" size={20} color="#FF8B94" />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Additional Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <FontAwesome name="calendar" size={18} color="#95E1A5" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Member Since</Text>
              <Text style={styles.infoValue}>{memberSinceDate}</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <FontAwesome name="fire" size={18} color="#FFD56B" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Current Streak</Text>
              <Text style={styles.infoValue}>{userStats.currentStreak} Days 🔥</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <FontAwesome name="star" size={18} color="#FF8B94" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Empathy Level</Text>
              <Text style={styles.infoValue}>{currentEmpathyLevel}</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarEmoji: {
    fontSize: 64,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  actionsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 2,
    borderColor: '#6B9BFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B9BFF',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 2,
    borderColor: '#FF8B94',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF8B94',
  },
  infoSection: {
    gap: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.6,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FF6B6B',
  },
});

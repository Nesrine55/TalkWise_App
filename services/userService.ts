// User service module
import { db } from './firebaseConfig';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';

/**
 * User data interface
 */
export interface UserData {
  userId: string;
  name: string;
  username: string;
  avatar: string;
  email?: string;
  memberSince: string;
}

/**
 * User stats interface
 */
export interface UserStats {
  messagesImproved: number;
  gamesCompleted: number;
  achievements: number;
  currentStreak: number;
  empathyLevel: string;
}

/**
 * Create a new user document in Firestore
 * @param userId - The unique user ID
 * @param data - User data to store
 */
export async function createUser(userId: string, data: Partial<UserData>): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    
    const userData: UserData = {
      userId,
      name: data.name || 'Hikma User',
      username: data.username || `@user${userId.slice(0, 6)}`,
      avatar: data.avatar || '👤',
      email: data.email,
      memberSince: data.memberSince || new Date().toISOString(),
    };

    await setDoc(userRef, userData);
    
    // Also initialize user stats
    const statsRef = doc(db, 'userStats', userId);
    const initialStats = {
      userId,
      messagesImproved: 0,
      gamesCompleted: 0,
      achievements: 0,
      currentStreak: 0,
      empathyLevel: 'Beginner',
      createdAt: new Date().toISOString(),
    };
    
    await setDoc(statsRef, initialStats);
  } catch (error) {
    console.error('Error creating user:', error);
    throw new Error('Failed to create user');
  }
}

/**
 * Fetch user data from Firestore
 * @param userId - The user ID to fetch
 * @returns User data or null if not found
 */
export async function getUser(userId: string): Promise<UserData | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return userDoc.data() as UserData;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw new Error('Failed to fetch user data');
  }
}

/**
 * Update user profile data
 * @param userId - The user ID to update
 * @param data - Partial user data to update
 */
export async function updateUser(userId: string, data: Partial<UserData>): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, data as any);
  } catch (error) {
    console.error('Error updating user:', error);
    throw new Error('Failed to update user data');
  }
}

/**
 * Fetch user stats from Firestore
 * @param userId - The user ID to fetch stats for
 * @returns User stats or null if not found
 */
export async function getUserStats(userId: string): Promise<UserStats | null> {
  try {
    const statsRef = doc(db, 'userStats', userId);
    const statsDoc = await getDoc(statsRef);
    
    if (statsDoc.exists()) {
      return statsDoc.data() as UserStats;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user stats:', error);
    throw new Error('Failed to fetch user stats');
  }
}

/**
 * Update user statistics in Firestore
 * Can increment fields or set them to specific values
 * @param userId - The user ID to update stats for
 * @param stats - Object containing stats to update
 *                Use positive numbers to increment, or pass { field: value, increment: false } to set
 */
export async function updateUserStats(
  userId: string, 
  stats: Record<string, number>,
  shouldIncrement: boolean = true
): Promise<void> {
  try {
    const userStatsRef = doc(db, 'userStats', userId);
    
    // Check if document exists
    const userStatsDoc = await getDoc(userStatsRef);
    
    if (!userStatsDoc.exists()) {
      // Initialize the document if it doesn't exist
      const initialStats = {
        userId,
        createdAt: new Date().toISOString(),
        messagesImproved: 0,
        gamesCompleted: 0,
        achievements: 0,
        currentStreak: 0,
        empathyLevel: 'Beginner',
        ...stats,
      };
      await setDoc(userStatsRef, initialStats);
    } else {
      // Update existing document
      const updates: Record<string, any> = {};
      
      for (const [key, value] of Object.entries(stats)) {
        if (shouldIncrement) {
          updates[key] = increment(value);
        } else {
          updates[key] = value;
        }
      }
      
      await updateDoc(userStatsRef, updates);
    }
  } catch (error) {
    console.error('Error updating user stats:', error);
    throw new Error('Failed to update user statistics');
  }
}

/**
 * Increment specific stat fields
 * @param userId - The user ID
 * @param stats - Stats to increment (e.g., { messagesImproved: 1, gamesCompleted: 1 })
 */
export async function incrementUserStats(userId: string, stats: Record<string, number>): Promise<void> {
  return updateUserStats(userId, stats, true);
}

/**
 * Set specific stat fields to exact values
 * @param userId - The user ID
 * @param stats - Stats to set (e.g., { currentStreak: 5, empathyLevel: 'Expert' })
 */
export async function setUserStats(userId: string, stats: Record<string, any>): Promise<void> {
  try {
    const userStatsRef = doc(db, 'userStats', userId);
    await updateDoc(userStatsRef, stats);
  } catch (error) {
    console.error('Error setting user stats:', error);
    throw new Error('Failed to set user statistics');
  }
}

export default {
  createUser,
  getUser,
  updateUser,
  getUserStats,
  updateUserStats,
  incrementUserStats,
  setUserStats,
};

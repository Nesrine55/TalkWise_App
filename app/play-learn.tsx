import { StyleSheet, TouchableOpacity, ScrollView, Animated, ActivityIndicator, Alert } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { generateGameScenarios, updateUserStats, GameScenario } from '@/services/aiService';
import { db } from '@/services/firebaseConfig';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

export default function HikmaQuestScreen() {
  const router = useRouter();
  const [scenarios, setScenarios] = useState<GameScenario[]>([]);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [selectedResponse, setSelectedResponse] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [completedScenarioIds, setCompletedScenarioIds] = useState<number[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // TODO: Replace with actual user ID from authentication
  const currentUserId = 'user123'; // Placeholder - integrate with your auth system

  const currentScenario = scenarios[currentScenarioIndex];
  const isLastScenario = currentScenarioIndex === scenarios.length - 1;

  // Load scenarios and previously completed scenario IDs on mount
  useEffect(() => {
    loadGameData();
  }, []);

  const loadGameData = async () => {
    setIsLoading(true);
    try {
      // Load completed scenario IDs from Firestore
      const completedQuery = query(
        collection(db, 'completedScenarios'),
        where('userId', '==', currentUserId)
      );
      const completedSnapshot = await getDocs(completedQuery);
      const completedIds = completedSnapshot.docs.map(doc => doc.data().scenarioId);
      setCompletedScenarioIds(completedIds);

      // Generate game scenarios from AI
      const response = await generateGameScenarios('medium', 3);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to generate scenarios');
      }

      setScenarios(response.data);
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to load game scenarios. Please try again.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
      console.error('Error loading game data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (showFeedback) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [showFeedback]);

  const handleResponseSelect = (index: number) => {
    setSelectedResponse(index);
    setShowFeedback(true);
  };

  const handleNext = async () => {
    if (isLastScenario) {
      // When completing the last scenario, update gamesCompleted count
      try {
        await updateUserStats(currentUserId, { gamesCompleted: 1 });
        
        // Store completed scenario ID to prevent repetition
        if (currentScenario && !completedScenarioIds.includes(currentScenario.id)) {
          await addDoc(collection(db, 'completedScenarios'), {
            userId: currentUserId,
            scenarioId: currentScenario.id,
            completedAt: new Date().toISOString(),
          });
        }

        Alert.alert(
          'Quest Completed! 🎉',
          'Great job! You\'ve improved your communication skills.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } catch (error) {
        console.error('Error updating game stats:', error);
        router.back();
      }
    } else {
      // Store completed scenario ID and move to next
      if (currentScenario && !completedScenarioIds.includes(currentScenario.id)) {
        try {
          await addDoc(collection(db, 'completedScenarios'), {
            userId: currentUserId,
            scenarioId: currentScenario.id,
            completedAt: new Date().toISOString(),
          });
          setCompletedScenarioIds([...completedScenarioIds, currentScenario.id]);
        } catch (error) {
          console.error('Error saving completed scenario:', error);
        }
      }

      setCurrentScenarioIndex(currentScenarioIndex + 1);
      setSelectedResponse(null);
      setShowFeedback(false);
    }
  };

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        {/* Loading State */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6B9BFF" />
            <Text style={styles.loadingText}>Loading scenarios...</Text>
          </View>
        ) : !currentScenario ? (
          <View style={styles.errorContainer}>
            <FontAwesome name="exclamation-circle" size={60} color="#FF6B6B" />
            <Text style={styles.errorText}>No scenarios available</Text>
          </View>
        ) : (
          <>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Hikma Quest 🎮</Text>
              <Text style={styles.scenarioCounter}>
                Scenario {currentScenarioIndex + 1} of {scenarios.length}
              </Text>
            </View>

            {/* Scenario Text */}
            <View style={styles.scenarioBox}>
              <Text style={styles.scenarioText}>{currentScenario.scenarioText}</Text>
            </View>

            {/* Character Dialogue */}
            <View style={styles.dialogueContainer}>
              <View style={styles.characterInfo}>
                <FontAwesome name="user-circle" size={24} color="#6B9BFF" />
                <Text style={styles.characterName}>{currentScenario.characterName}</Text>
              </View>
              <View style={styles.chatBubble}>
                <Text style={styles.dialogueText}>{currentScenario.characterDialogue}</Text>
              </View>
            </View>

            {/* Response Buttons */}
            <View style={styles.responsesContainer}>
              <Text style={styles.responsesTitle}>How do you respond?</Text>
              {currentScenario.responses.map((response, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.responseButton,
                    selectedResponse === index && styles.selectedResponseButton,
                    selectedResponse === index && response.isGood && styles.goodResponseButton,
                    selectedResponse === index && !response.isGood && styles.badResponseButton,
                  ]}
                  onPress={() => handleResponseSelect(index)}
                  disabled={selectedResponse !== null}
                >
                  <Text
                    style={[
                      styles.responseText,
                      selectedResponse === index && styles.selectedResponseText,
                    ]}
                  >
                    {response.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Feedback */}
            {showFeedback && selectedResponse !== null && (
              <Animated.View style={[styles.feedbackContainer, { opacity: fadeAnim }]}>
                <View
                  style={[
                    styles.feedbackBox,
                    currentScenario.responses[selectedResponse].isGood
                      ? styles.goodFeedback
                      : styles.improveFeedback,
                  ]}
                >
                  <FontAwesome
                    name={currentScenario.responses[selectedResponse].isGood ? 'check-circle' : 'lightbulb-o'}
                    size={24}
                    color="#fff"
                  />
                  <Text style={styles.feedbackText}>
                    {currentScenario.responses[selectedResponse].feedback}
                  </Text>
                </View>
              </Animated.View>
            )}

            {/* Next Button */}
            {showFeedback && (
              <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                <Text style={styles.nextButtonText}>
                  {isLastScenario ? 'Complete Quest' : 'Next Scenario'}
                </Text>
                <FontAwesome name="arrow-right" size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </>
        )}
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
  header: {
    marginTop: 10,
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scenarioCounter: {
    fontSize: 14,
    opacity: 0.6,
  },
  scenarioBox: {
    backgroundColor: '#F0F4FF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  scenarioText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#2C3E50',
  },
  dialogueContainer: {
    marginBottom: 30,
  },
  characterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  characterName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B9BFF',
  },
  chatBubble: {
    backgroundColor: '#6B9BFF',
    padding: 16,
    borderRadius: 20,
    borderTopLeftRadius: 4,
    maxWidth: '85%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dialogueText: {
    fontSize: 15,
    color: '#fff',
    lineHeight: 22,
  },
  responsesContainer: {
    marginBottom: 20,
  },
  responsesTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  responseButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  selectedResponseButton: {
    borderWidth: 2,
  },
  goodResponseButton: {
    backgroundColor: '#95E1A5',
    borderColor: '#4CAF50',
  },
  badResponseButton: {
    backgroundColor: '#FFB3BA',
    borderColor: '#F44336',
  },
  responseText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2C3E50',
  },
  selectedResponseText: {
    fontWeight: '600',
    color: '#fff',
  },
  feedbackContainer: {
    marginBottom: 20,
  },
  feedbackBox: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    alignItems: 'center',
  },
  goodFeedback: {
    backgroundColor: '#4CAF50',
  },
  improveFeedback: {
    backgroundColor: '#FF9800',
  },
  feedbackText: {
    flex: 1,
    fontSize: 15,
    color: '#fff',
    lineHeight: 22,
    fontWeight: '500',
  },
  nextButton: {
    backgroundColor: '#6B9BFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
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
    paddingVertical: 60,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FF6B6B',
  },
});

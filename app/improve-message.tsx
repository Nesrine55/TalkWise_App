import { StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Share, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as Clipboard from 'expo-clipboard';
import { improveMessage as improveMessageAI, updateUserStats, ImprovedMessage } from '@/services/aiService';
import { db } from '@/services/firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';

export default function ImproveMessageScreen() {
  const [userMessage, setUserMessage] = useState('');
  const [improvedMessages, setImprovedMessages] = useState<ImprovedMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // TODO: Replace with actual user ID from authentication
  const currentUserId = 'user123'; // Placeholder - integrate with your auth system

  const improveMessage = async () => {
    if (!userMessage.trim()) {
      Alert.alert('Please enter a message', 'Type a message you want to improve.');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Call improveMessage() from aiService
      const response = await improveMessageAI(userMessage);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to improve message');
      }

      const improved = response.data;
      setImprovedMessages(improved);

      // 2. Save the original message and improved messages to Firestore
      try {
        await addDoc(collection(db, 'messages'), {
          userId: currentUserId,
          originalMessage: userMessage,
          improvedMessages: improved.map(msg => ({
            type: msg.type,
            text: msg.text,
          })),
          timestamp: new Date().toISOString(),
        });

        // 3. Increment messagesImproved in user's stats
        await updateUserStats(currentUserId, { messagesImproved: 1 });
      } catch (dbError) {
        console.error('Error saving to Firestore:', dbError);
        // Don't show error to user, continue with displaying results
      }

    } catch (error) {
      // Show error alert if API fails
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to improve message. Please try again.'
      );
      setImprovedMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text: string, type: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied!', `${type} version copied to clipboard.`);
  };

  const handleShare = async (text: string, type: string) => {
    try {
      await Share.share({
        message: text,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share message.');
    }
  };

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Improve Your Message ✨</Text>
          <Text style={styles.subtitle}>
            Get AI-powered suggestions to make your message more respectful, neutral, or friendly!
          </Text>
        </View>

        {/* Input Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Your Message</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message here..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={6}
            value={userMessage}
            onChangeText={setUserMessage}
            textAlignVertical="top"
          />
        </View>

        {/* Improve Button */}
        <TouchableOpacity
          style={[styles.improveButton, isLoading && styles.disabledButton]}
          onPress={improveMessage}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.improveButtonText}>Improving...</Text>
            </>
          ) : (
            <>
              <FontAwesome name="magic" size={18} color="#fff" />
              <Text style={styles.improveButtonText}>Improve Message</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Improved Messages */}
        {improvedMessages.length > 0 && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>Improved Versions</Text>
            {improvedMessages.map((message, index) => (
              <View key={index} style={[styles.messageCard, { borderLeftColor: message.color }]}>
                <View style={styles.messageHeader}>
                  <View style={styles.messageTypeContainer}>
                    <FontAwesome name={message.icon as any} size={20} color={message.color} />
                    <Text style={[styles.messageType, { color: message.color }]}>
                      {message.type}
                    </Text>
                  </View>
                </View>
                <Text style={styles.messageText}>{message.text}</Text>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleCopy(message.text, message.type)}
                  >
                    <FontAwesome name="copy" size={16} color="#666" />
                    <Text style={styles.actionButtonText}>Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleShare(message.text, message.type)}
                  >
                    <FontAwesome name="share-alt" size={16} color="#666" />
                    <Text style={styles.actionButtonText}>Share</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Empty State */}
        {improvedMessages.length === 0 && !isLoading && (
          <View style={styles.emptyState}>
            <FontAwesome name="lightbulb-o" size={60} color="#ccc" />
            <Text style={styles.emptyStateText}>
              Type a message and tap "Improve Message" to get AI-powered suggestions!
            </Text>
          </View>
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
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  inputSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
    backgroundColor: '#F9F9F9',
  },
  improveButton: {
    backgroundColor: '#6B9BFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledButton: {
    opacity: 0.6,
  },
  improveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  resultsSection: {
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  messageCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  messageTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  messageType: {
    fontSize: 16,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2C3E50',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    opacity: 0.5,
  },
  emptyStateText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
});

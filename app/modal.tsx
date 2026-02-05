import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { generatePostSuggestion } from '@/services/aiService';
import { db } from '@/services/firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';

export default function CreatePostScreen() {
  const router = useRouter();
  const [postMessage, setPostMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // TODO: Replace with actual user ID and username from authentication
  const currentUserId = 'user123'; // Placeholder
  const currentUsername = 'CurrentUser'; // Placeholder

  const handleSubmit = async () => {
    if (!postMessage.trim()) {
      Alert.alert('Error', 'Please write a message before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Call generatePostSuggestion() from aiService to get AI suggestion
      const suggestionResponse = await generatePostSuggestion(postMessage);

      let aiSuggestion = '';
      if (suggestionResponse.success && suggestionResponse.data) {
        aiSuggestion = suggestionResponse.data.improvedMessage;
      } else {
        // If AI suggestion fails, still allow post submission
        console.warn('AI suggestion failed:', suggestionResponse.error);
        aiSuggestion = 'Great message! Keep practicing respectful communication.';
      }

      // 2. Save post to Firestore 'posts' collection
      await addDoc(collection(db, 'posts'), {
        userId: currentUserId,
        username: currentUsername,
        message: postMessage.trim(),
        aiSuggestion: aiSuggestion,
        timestamp: new Date().toISOString(),
        likes: [], // Initialize empty likes array
        comments: [], // Initialize empty comments array
      });

      Alert.alert(
        'Success! 🎉',
        'Your post has been shared with the community!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back to CommunityScreen and refresh post list
              router.back();
            },
          },
        ]
      );

      setPostMessage('');
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert(
        'Error',
        'Failed to create post. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <FontAwesome name="times" size={24} color="#666" />
          </TouchableOpacity>
          <Text style={styles.title}>Create Post</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Instructions */}
        <View style={styles.instructionsBox}>
          <FontAwesome name="lightbulb-o" size={20} color="#FFB84D" />
          <Text style={styles.instructionsText}>
            Share a message you want feedback on! Our AI will suggest improvements to help you communicate better.
          </Text>
        </View>

        {/* Post Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Your Message</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Write your message here... For example: 'Can I borrow your book?'"
            placeholderTextColor="#999"
            multiline
            numberOfLines={8}
            value={postMessage}
            onChangeText={setPostMessage}
            textAlignVertical="top"
            editable={!isSubmitting}
          />
          <Text style={styles.charCount}>{postMessage.length} characters</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>Posting...</Text>
            </>
          ) : (
            <>
              <FontAwesome name="send" size={16} color="#fff" />
              <Text style={styles.submitButtonText}>Submit Post</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Tips for Better Posts:</Text>
          <View style={styles.tipItem}>
            <FontAwesome name="check-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Be specific about the situation</Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="check-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Share what you want to improve</Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="check-circle" size={14} color="#4CAF50" />
            <Text style={styles.tipText}>Keep it respectful and constructive</Text>
          </View>
        </View>
      </ScrollView>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  instructionsBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF9E6',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB84D',
  },
  instructionsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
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
    minHeight: 150,
    backgroundColor: '#F9F9F9',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 6,
  },
  submitButton: {
    backgroundColor: '#6B9BFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 24,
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
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  tipsSection: {
    backgroundColor: '#F0F4FF',
    padding: 16,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#555',
  },
});

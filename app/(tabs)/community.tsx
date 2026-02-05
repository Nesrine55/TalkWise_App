import { StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { db } from '@/services/firebaseConfig';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

interface Comment {
  userId: string;
  username: string;
  text: string;
  timestamp: string;
}

interface Post {
  id: string;
  userId: string;
  username: string;
  message: string;
  aiSuggestion: string;
  likes: string[];
  comments: Comment[];
  timestamp: string;
}

export default function CommunityScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [commentText, setCommentText] = useState('');
  const [showCommentModal, setShowCommentModal] = useState(false);

  // TODO: Replace with actual user ID and username from authentication
  const currentUserId = 'user123'; // Placeholder
  const currentUsername = 'CurrentUser'; // Placeholder

  // Fetch posts from Firestore with real-time updates using onSnapshot
  useEffect(() => {
    const postsQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const postsData: Post[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        } as Post));
        setPosts(postsData);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching posts:', error);
        Alert.alert('Error', 'Failed to load posts. Please try again.');
        setIsLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleLike = async (post: Post) => {
    try {
      const postRef = doc(db, 'posts', post.id);
      const isLiked = post.likes.includes(currentUserId);

      if (isLiked) {
        // Remove like
        await updateDoc(postRef, {
          likes: arrayRemove(currentUserId),
        });
      } else {
        // Add like
        await updateDoc(postRef, {
          likes: arrayUnion(currentUserId),
        });
      }
    } catch (error) {
      console.error('Error updating like:', error);
      Alert.alert('Error', 'Failed to update like. Please try again.');
    }
  };

  const handleComment = (post: Post) => {
    setSelectedPost(post);
    setShowCommentModal(true);
  };

  const submitComment = async () => {
    if (!commentText.trim() || !selectedPost) {
      Alert.alert('Error', 'Please enter a comment.');
      return;
    }

    try {
      const postRef = doc(db, 'posts', selectedPost.id);
      const newComment: Comment = {
        userId: currentUserId,
        username: currentUsername,
        text: commentText.trim(),
        timestamp: new Date().toISOString(),
      };

      await updateDoc(postRef, {
        comments: arrayUnion(newComment),
      });

      setCommentText('');
      setShowCommentModal(false);
      setSelectedPost(null);
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment. Please try again.');
    }
  };

  const handleCreatePost = () => {
    // Navigate to CreatePostScreen (modal)
    router.push('/modal');
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Community Feed 🌟</Text>
          <Text style={styles.subtitle}>
            Learn from others and share your communication journey!
          </Text>
        </View>

        {/* Loading State */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6B9BFF" />
            <Text style={styles.loadingText}>Loading posts...</Text>
          </View>
        ) : posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome name="comments-o" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No posts yet. Be the first to share!</Text>
          </View>
        ) : (
          /* Posts Feed */
          posts.map((post) => {
            const isLiked = post.likes.includes(currentUserId);
            const likesCount = post.likes.length;
            const commentsCount = post.comments.length;

            return (
              <View key={post.id} style={styles.postCard}>
                {/* User Info */}
                <View style={styles.postHeader}>
                  <View style={styles.userInfo}>
                    <FontAwesome name="user-circle" size={40} color="#6B9BFF" />
                    <Text style={styles.username}>{post.username}</Text>
                  </View>
                </View>

                {/* User Message */}
                <View style={styles.messageSection}>
                  <Text style={styles.sectionLabel}>Original Message:</Text>
                  <Text style={styles.userMessage}>{post.message}</Text>
                </View>

                {/* AI Suggestion */}
                {post.aiSuggestion && (
                  <View style={styles.suggestionSection}>
                    <View style={styles.suggestionHeader}>
                      <FontAwesome name="magic" size={14} color="#FF8B94" />
                      <Text style={styles.sectionLabel}>AI Suggestion:</Text>
                    </View>
                    <Text style={styles.aiSuggestion}>{post.aiSuggestion}</Text>
                  </View>
                )}

                {/* Interaction Buttons */}
                <View style={styles.actionBar}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleLike(post)}
                  >
                    <FontAwesome
                      name={isLiked ? 'heart' : 'heart-o'}
                      size={18}
                      color={isLiked ? '#FF8B94' : '#666'}
                    />
                    <Text style={[styles.actionText, isLiked && styles.likedText]}>
                      {likesCount}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleComment(post)}
                  >
                    <FontAwesome name="comment-o" size={18} color="#666" />
                    <Text style={styles.actionText}>{commentsCount}</Text>
                  </TouchableOpacity>
                </View>

                {/* Display Comments */}
                {post.comments.length > 0 && (
                  <View style={styles.commentsSection}>
                    {post.comments.slice(-3).map((comment, index) => (
                      <View key={index} style={styles.commentItem}>
                        <Text style={styles.commentUsername}>{comment.username}</Text>
                        <Text style={styles.commentText}>{comment.text}</Text>
                      </View>
                    ))}
                    {post.comments.length > 3 && (
                      <Text style={styles.moreComments}>
                        +{post.comments.length - 3} more comments
                      </Text>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreatePost}
        activeOpacity={0.8}
      >
        <FontAwesome name="plus" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Comment Modal */}
      <Modal
        visible={showCommentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCommentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Comment</Text>
              <TouchableOpacity onPress={() => setShowCommentModal(false)}>
                <FontAwesome name="times" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {selectedPost && (
              <View style={styles.postPreview}>
                <Text style={styles.previewUsername}>{selectedPost.username}</Text>
                <Text style={styles.previewMessage} numberOfLines={2}>
                  {selectedPost.message}
                </Text>
              </View>
            )}

            <TextInput
              style={styles.commentInput}
              placeholder="Write your comment..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              value={commentText}
              onChangeText={setCommentText}
              textAlignVertical="top"
            />

            <TouchableOpacity style={styles.submitButton} onPress={submitComment}>
              <Text style={styles.submitButtonText}>Post Comment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    marginBottom: 20,
    marginTop: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postHeader: {
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
  },
  messageSection: {
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  userMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2C3E50',
  },
  suggestionSection: {
    backgroundColor: '#FFF5F7',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FF8B94',
    marginBottom: 12,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  aiSuggestion: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
    fontStyle: 'italic',
  },
  actionBar: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  likedText: {
    color: '#FF8B94',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6B9BFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
  },
  commentsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  commentItem: {
    marginBottom: 8,
    paddingLeft: 8,
  },
  commentUsername: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B9BFF',
    marginBottom: 2,
  },
  commentText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  moreComments: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  postPreview: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  previewUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B9BFF',
    marginBottom: 4,
  },
  previewMessage: {
    fontSize: 13,
    color: '#666',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    minHeight: 100,
    marginBottom: 16,
    backgroundColor: '#F9F9F9',
  },
  submitButton: {
    backgroundColor: '#6B9BFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

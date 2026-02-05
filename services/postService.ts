// Post service module
import { db } from './firebaseConfig';
import { collection, addDoc, getDocs, query, orderBy, doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

/**
 * Comment interface
 */
export interface Comment {
  userId: string;
  username: string;
  text: string;
  timestamp: string;
}

/**
 * Post interface
 */
export interface Post {
  id: string;
  userId: string;
  username: string;
  message: string;
  aiSuggestion: string;
  timestamp: string;
  likes: string[];
  comments: Comment[];
}

/**
 * Create a new post in Firestore
 * @param userId - The ID of the user creating the post
 * @param username - The username of the user creating the post
 * @param originalMessage - The original message text
 * @param aiSuggestion - The AI-generated suggestion
 * @returns The ID of the created post
 */
export async function createPost(
  userId: string,
  username: string,
  originalMessage: string,
  aiSuggestion: string
): Promise<string> {
  try {
    const postData = {
      userId,
      username,
      message: originalMessage,
      aiSuggestion,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
    };

    const docRef = await addDoc(collection(db, 'posts'), postData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating post:', error);
    throw new Error('Failed to create post');
  }
}

/**
 * Fetch all posts from Firestore ordered by timestamp descending
 * @returns Array of posts
 */
export async function getPosts(): Promise<Post[]> {
  try {
    const postsQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc')
    );

    const querySnapshot = await getDocs(postsQuery);
    const posts: Post[] = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Post));

    return posts;
  } catch (error) {
    console.error('Error fetching posts:', error);
    throw new Error('Failed to fetch posts');
  }
}

/**
 * Get a single post by ID
 * @param postId - The post ID
 * @returns Post data or null if not found
 */
export async function getPost(postId: string): Promise<Post | null> {
  try {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);

    if (postDoc.exists()) {
      return {
        id: postDoc.id,
        ...postDoc.data(),
      } as Post;
    }

    return null;
  } catch (error) {
    console.error('Error fetching post:', error);
    throw new Error('Failed to fetch post');
  }
}

/**
 * Add or remove a like from a post
 * @param postId - The post ID
 * @param userId - The user ID liking/unliking the post
 * @param shouldLike - True to like, false to unlike
 */
export async function likePost(postId: string, userId: string, shouldLike: boolean = true): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);

    if (shouldLike) {
      // Add userId to likes array
      await updateDoc(postRef, {
        likes: arrayUnion(userId),
      });
    } else {
      // Remove userId from likes array
      await updateDoc(postRef, {
        likes: arrayRemove(userId),
      });
    }
  } catch (error) {
    console.error('Error updating like:', error);
    throw new Error('Failed to update like');
  }
}

/**
 * Toggle like status for a post
 * @param postId - The post ID
 * @param userId - The user ID
 * @param isCurrentlyLiked - Current like status
 */
export async function toggleLike(postId: string, userId: string, isCurrentlyLiked: boolean): Promise<void> {
  return likePost(postId, userId, !isCurrentlyLiked);
}

/**
 * Add a comment to a post
 * @param postId - The post ID
 * @param userId - The user ID adding the comment
 * @param username - The username of the commenter
 * @param commentText - The comment text
 */
export async function commentPost(
  postId: string,
  userId: string,
  username: string,
  commentText: string
): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);

    const comment: Comment = {
      userId,
      username,
      text: commentText,
      timestamp: new Date().toISOString(),
    };

    // Add comment to comments array
    await updateDoc(postRef, {
      comments: arrayUnion(comment),
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    throw new Error('Failed to add comment');
  }
}

/**
 * Delete a post
 * @param postId - The post ID to delete
 * @param userId - The user ID (for authorization check)
 */
export async function deletePost(postId: string, userId: string): Promise<void> {
  try {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);

    if (!postDoc.exists()) {
      throw new Error('Post not found');
    }

    const postData = postDoc.data();
    if (postData.userId !== userId) {
      throw new Error('Unauthorized: You can only delete your own posts');
    }

    // Note: Using updateDoc to mark as deleted instead of actual deletion
    // This preserves data integrity. Implement actual delete if needed.
    await updateDoc(postRef, {
      deleted: true,
      deletedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error deleting post:', error);
    throw new Error('Failed to delete post');
  }
}

/**
 * Get posts by a specific user
 * @param userId - The user ID
 * @returns Array of posts by the user
 */
export async function getPostsByUser(userId: string): Promise<Post[]> {
  try {
    const posts = await getPosts();
    return posts.filter(post => post.userId === userId);
  } catch (error) {
    console.error('Error fetching user posts:', error);
    throw new Error('Failed to fetch user posts');
  }
}

export default {
  createPost,
  getPosts,
  getPost,
  likePost,
  toggleLike,
  commentPost,
  deletePost,
  getPostsByUser,
};

import axios from 'axios';
import { db } from './firebaseConfig';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';

// Configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const USE_MOCK_DATA = !OPENAI_API_KEY || OPENAI_API_KEY === process.env.API_KEY;

// Types
export interface ImprovedMessage {
  type: string;
  text: string;
  icon: string;
  color: string;
}

export interface GameScenario {
  id: number;
  scenarioText: string;
  characterName: string;
  characterDialogue: string;
  responses: {
    text: string;
    feedback: string;
    isGood: boolean;
  }[];
}

export interface CommunityPostSuggestion {
  originalMessage: string;
  improvedMessage: string;
  category: string;
}

export interface AIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Helper function to check if API key is valid
function hasValidAPIKey(): boolean {
  return !!(OPENAI_API_KEY && OPENAI_API_KEY !== process.env.API_KEY);
}

// Helper function to make OpenAI API calls
async function callOpenAI(prompt: string, systemPrompt: string): Promise<string> {
  // Check if API key is configured
  if (!hasValidAPIKey()) {
    throw new Error('OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.');
  }

  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        timeout: 30000, // 30 second timeout
      }
    );

    return response.data.choices[0]?.message?.content || '';
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(`OpenAI API Error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}`);
      } else if (error.request) {
        throw new Error('Network error: Unable to reach OpenAI API');
      }
    }
    throw new Error('Failed to call OpenAI API');
  }
}

/**
 * Improve a user's message with different tones
 * @param message - The original message to improve
 * @returns Three versions: Respectful, Neutral, and Friendly
 */
export async function improveMessage(message: string): Promise<AIResponse<ImprovedMessage[]>> {
  try {
    if (!message.trim()) {
      return {
        success: false,
        error: 'Message cannot be empty',
      };
    }

    // Use mock data if API key is not configured
    if (USE_MOCK_DATA) {
      console.warn('Using mock data: OpenAI API key not configured');
      const improvedMessages: ImprovedMessage[] = [
        {
          type: 'Respectful',
          text: `I hope this message finds you well. ${message} I appreciate your time and consideration.`,
          icon: 'star',
          color: '#6B9BFF',
        },
        {
          type: 'Neutral',
          text: `${message} Please let me know if you have any questions.`,
          icon: 'balance-scale',
          color: '#95E1A5',
        },
        {
          type: 'Friendly',
          text: `Hey! ${message} Hope you're having a great day! 😊`,
          icon: 'heart',
          color: '#FFD56B',
        },
      ];

      return {
        success: true,
        data: improvedMessages,
      };
    }

    const systemPrompt = `You are a helpful communication coach that helps users improve their messages to be more respectful, clear, and empathetic. You specialize in teaching social and emotional skills.`;

    const prompt = `Please improve the following message in three different ways:
1. Respectful (formal and polite)
2. Neutral (balanced and professional)
3. Friendly (warm and casual)

Original message: "${message}"

Return ONLY a JSON object with this structure:
{
  "respectful": "improved message here",
  "neutral": "improved message here",
  "friendly": "improved message here"
}`;

    const responseText = await callOpenAI(prompt, systemPrompt);
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const improvedMessages: ImprovedMessage[] = [
      {
        type: 'Respectful',
        text: parsed.respectful,
        icon: 'star',
        color: '#6B9BFF',
      },
      {
        type: 'Neutral',
        text: parsed.neutral,
        icon: 'balance-scale',
        color: '#95E1A5',
      },
      {
        type: 'Friendly',
        text: parsed.friendly,
        icon: 'heart',
        color: '#FFD56B',
      },
    ];

    return {
      success: true,
      data: improvedMessages,
    };
  } catch (error) {
    console.error('Error improving message:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to improve message',
    };
  }
}

/**
 * Generate game scenarios for Hikma Quest
 * @param difficulty - Easy, Medium, or Hard
 * @param count - Number of scenarios to generate
 * @returns Array of game scenarios
 */
export async function generateGameScenarios(
  difficulty: 'easy' | 'medium' | 'hard' = 'medium',
  count: number = 3
): Promise<AIResponse<GameScenario[]>> {
  try {
    // Use mock data if API key is not configured
    if (USE_MOCK_DATA) {
      console.warn('Using mock data: OpenAI API key not configured');
      const mockScenarios: GameScenario[] = [
        {
          id: 1,
          scenarioText: "You're at school and see a classmate sitting alone during lunch.",
          characterName: "Sarah",
          characterDialogue: "I wish someone would sit with me...",
          responses: [
            {
              text: "Hey! Mind if I join you?",
              feedback: "Great job! Your kindness made Sarah feel included. 🌟",
              isGood: true,
            },
            {
              text: "Why are you sitting alone?",
              feedback: "That might make her uncomfortable. Try a friendlier approach! 💭",
              isGood: false,
            },
            {
              text: "Hi Sarah! How's your day going?",
              feedback: "Excellent! Starting with a friendly greeting is perfect. ✨",
              isGood: true,
            },
          ],
        },
        {
          id: 2,
          scenarioText: "Your friend borrowed your book and returned it with a torn page.",
          characterName: "Ahmed",
          characterDialogue: "Oh no, I'm really sorry about the page...",
          responses: [
            {
              text: "It's okay, accidents happen!",
              feedback: "Wonderful! You showed understanding and forgiveness. 🌈",
              isGood: true,
            },
            {
              text: "You need to buy me a new book!",
              feedback: "That's too harsh. A kinder response works better. 💬",
              isGood: false,
            },
            {
              text: "No worries, maybe we can fix it together?",
              feedback: "Perfect! You found a positive solution together. 🌟",
              isGood: true,
            },
          ],
        },
        {
          id: 3,
          scenarioText: "Your sibling wants to play, but you're busy with homework.",
          characterName: "Your Sibling",
          characterDialogue: "Can we play now? Please?",
          responses: [
            {
              text: "Not now, I'm busy!",
              feedback: "Try being more considerate of their feelings. 💭",
              isGood: false,
            },
            {
              text: "I need to finish homework first. Can we play after?",
              feedback: "Excellent! You balanced your needs and theirs. ⭐",
              isGood: true,
            },
            {
              text: "Let's play for 10 minutes, then I'll do homework!",
              feedback: "Great compromise! You found a creative solution. 🎯",
              isGood: true,
            },
          ],
        },
      ];

      return {
        success: true,
        data: mockScenarios.slice(0, count),
      };
    }

    const systemPrompt = `You are an educational game designer specializing in social-emotional learning and communication skills for children and teens.`;

    const prompt = `Generate ${count} social interaction scenarios for a communication skills game. 
Difficulty: ${difficulty}

Each scenario should teach empathy, respect, and effective communication.

Return ONLY a JSON array with this structure:
[
  {
    "scenarioText": "description of the situation",
    "characterName": "character's name",
    "characterDialogue": "what the character says",
    "responses": [
      {
        "text": "response option 1",
        "feedback": "explanation of why this is good/bad",
        "isGood": true
      },
      {
        "text": "response option 2",
        "feedback": "explanation",
        "isGood": false
      },
      {
        "text": "response option 3",
        "feedback": "explanation",
        "isGood": true
      }
    ]
  }
]

Make sure each scenario has exactly 3 response options, with at least one good and one bad response.`;

    const responseText = await callOpenAI(prompt, systemPrompt);
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const scenarios: GameScenario[] = JSON.parse(jsonMatch[0]).map((s: any, index: number) => ({
      id: index + 1,
      ...s,
    }));

    return {
      success: true,
      data: scenarios,
    };
  } catch (error) {
    console.error('Error generating game scenarios:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate scenarios',
    };
  }
}

/**
 * Generate AI suggestions for community posts
 * @param originalMessage - The user's original message
 * @returns Suggestion for improvement
 */
export async function generatePostSuggestion(
  originalMessage: string
): Promise<AIResponse<CommunityPostSuggestion>> {
  try {
    if (!originalMessage.trim()) {
      return {
        success: false,
        error: 'Message cannot be empty',
      };
    }

    // Use mock data if API key is not configured
    if (USE_MOCK_DATA) {
      console.warn('Using mock data: OpenAI API key not configured');
      const suggestion: CommunityPostSuggestion = {
        originalMessage,
        improvedMessage: `Great message! Consider adding: "I'd appreciate your help with this. Thank you for your time!"`,
        category: 'tone',
      };

      return {
        success: true,
        data: suggestion,
      };
    }

    const systemPrompt = `You are a communication coach helping users improve their social interactions. Provide constructive, encouraging suggestions.`;

    const prompt = `Analyze this message and provide an improved version that is more respectful, clear, and empathetic:

Original: "${originalMessage}"

Return ONLY a JSON object with this structure:
{
  "improvedMessage": "your improved version",
  "category": "the type of improvement (e.g., 'tone', 'clarity', 'empathy', 'respect')"
}`;

    const responseText = await callOpenAI(prompt, systemPrompt);
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const suggestion: CommunityPostSuggestion = {
      originalMessage,
      improvedMessage: parsed.improvedMessage,
      category: parsed.category,
    };

    return {
      success: true,
      data: suggestion,
    };
  } catch (error) {
    console.error('Error generating post suggestion:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate suggestion',
    };
  }
}

/**
 * Get personalized AI tips for improving communication
 * @param userStats - User's current stats (optional)
 * @returns Array of personalized tips
 */
export async function getPersonalizedTips(
  userStats?: {
    empathyScore: number;
    scenariosCompleted: number;
    messagesImproved: number;
  }
): Promise<AIResponse<string[]>> {
  try {
    const systemPrompt = `You are a communication coach providing personalized tips for improving social and emotional skills.`;

    const statsInfo = userStats
      ? `User stats: Empathy score ${userStats.empathyScore}/100, completed ${userStats.scenariosCompleted} scenarios, improved ${userStats.messagesImproved} messages.`
      : 'No user stats available.';

    const prompt = `${statsInfo}

Provide 3 specific, actionable tips for improving communication skills.

Return ONLY a JSON array of strings:
["tip 1", "tip 2", "tip 3"]`;

    const responseText = await callOpenAI(prompt, systemPrompt);
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from AI');
    }

    const tips: string[] = JSON.parse(jsonMatch[0]);

    return {
      success: true,
      data: tips,
    };
  } catch (error) {
    console.error('Error getting personalized tips:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get tips',
    };
  }
}

/**
 * Update user statistics in Firestore
 * @param userId - The user's ID
 * @param stats - Object containing stats to increment (e.g., { messagesImproved: 1 })
 */
export async function updateUserStats(userId: string, stats: Record<string, number>): Promise<void> {
  try {
    const userStatsRef = doc(db, 'userStats', userId);
    
    // Check if document exists
    const userStatsDoc = await getDoc(userStatsRef);
    
    // Create increment object
    const updates: Record<string, any> = {};
    for (const [key, value] of Object.entries(stats)) {
      updates[key] = increment(value);
    }
    
    if (!userStatsDoc.exists()) {
      // Initialize the document if it doesn't exist
      const initialStats: Record<string, any> = {
        userId,
        createdAt: new Date().toISOString(),
        messagesImproved: 0,
        gamesPlayed: 0,
        postsCreated: 0,
        ...stats,
      };
      await setDoc(userStatsRef, initialStats);
    } else {
      // Update existing document
      await updateDoc(userStatsRef, updates);
    }
  } catch (error) {
    console.error('Error updating user stats:', error);
    throw new Error('Failed to update user statistics');
  }
}

export default {
  improveMessage,
  generateGameScenarios,
  generatePostSuggestion,
  getPersonalizedTips,
  updateUserStats,
};

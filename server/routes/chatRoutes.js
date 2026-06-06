import express from 'express';
import { chatWithAgent } from '../controllers/agentController.js';
import ChatSession from '../models/Chat.js';

const router = express.Router();

// Chat message endpoint
router.post('/message', async (req, res) => {
  const { sessionId, message, schema, apiKey, apiProvider } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ message: 'Session ID and message content are required.' });
  }

  try {
    let session = null;
    
    // Fetch or create session if MongoDB is running
    try {
      session = await ChatSession.findOne({ sessionId });
      if (!session) {
        session = new ChatSession({
          sessionId,
          title: message.substring(0, 30) + '...',
          messages: []
        });
      }
    } catch (e) {
      console.warn('MongoDB not available; chat session will run transiently.');
    }

    const chatHistory = session ? session.messages : [];
    
    // Execute AI Agent Chatbot
    const reply = await chatWithAgent(chatHistory, message, schema, apiKey, apiProvider);

    // Save history
    if (session) {
      session.messages.push({ role: 'user', content: message });
      session.messages.push({ role: 'assistant', content: reply });
      session.updatedAt = Date.now();
      await session.save();
    }

    res.json({
      reply,
      history: session ? session.messages : [
        { role: 'user', content: message, timestamp: new Date() },
        { role: 'assistant', content: reply, timestamp: new Date() }
      ]
    });

  } catch (error) {
    res.status(500).json({ message: 'Chat agent failed', error: error.message });
  }
});

// Get session details
router.get('/session/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  try {
    let session = null;
    try {
      session = await ChatSession.findOne({ sessionId });
    } catch (e) {
      console.warn('MongoDB not available for fetching session.');
    }

    if (!session) {
      return res.json({ messages: [] });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching session', error: error.message });
  }
});

export default router;

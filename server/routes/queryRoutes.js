import express from 'express';
import { generateSQL, explainAndOptimizeSQL } from '../controllers/agentController.js';
import History from '../models/History.js';

const router = express.Router();

// Convert query
router.post('/convert', async (req, res) => {
  const { query, schema, language, apiKey, apiProvider } = req.body;

  if (!query || !schema) {
    return res.status(400).json({ message: 'Query and active schema are required.' });
  }

  try {
    const start = Date.now();
    
    // Step 1: SQL Generation Agent
    const generatedSQL = await generateSQL(schema, query, language, apiKey, apiProvider);
    
    let explanation = '';
    let optimizationTips = '';
    
    // Step 2: SQL Explanation & Optimization Agent (only if translation didn't output error)
    if (!generatedSQL.startsWith('-- ERROR:')) {
      try {
        const analysis = await explainAndOptimizeSQL(schema, generatedSQL, query, language, apiKey, apiProvider);
        explanation = analysis.explanation;
        optimizationTips = analysis.optimization;
      } catch (err) {
        console.warn('Analysis agent failed, falling back to basic messages.', err);
        explanation = 'Could not generate explanation automatically.';
        optimizationTips = 'Keep queries simple and index joining columns.';
      }
    } else {
      explanation = 'AI Agent was unable to parse this request with the current schema.';
    }

    const executionTimeMs = Date.now() - start;

    // Save to history (if MongoDB is connected, fail silently if not)
    let historyEntry = null;
    try {
      historyEntry = new History({
        nativeQuery: query,
        language: language || 'English',
        schemaName: schema.name,
        generatedSQL,
        explanation,
        optimizationTips,
        executionTimeMs
      });
      await historyEntry.save();
    } catch (dbErr) {
      console.warn('Failed to persist history entry to MongoDB:', dbErr.message);
    }

    res.json({
      sql: generatedSQL,
      explanation,
      optimization: optimizationTips,
      executionTimeMs,
      historyId: historyEntry ? historyEntry._id : null
    });

  } catch (error) {
    res.status(500).json({ message: 'Agent conversion pipeline failed', error: error.message });
  }
});

// Update execution feedback in history
router.post('/feedback', async (req, res) => {
  const { historyId, success, executionTime } = req.body;
  if (!historyId) return res.status(400).json({ message: 'History ID required.' });

  try {
    const entry = await History.findById(historyId);
    if (entry) {
      entry.executionSuccess = success;
      if (executionTime) entry.executionTimeMs = executionTime;
      await entry.save();
      return res.json({ message: 'Feedback updated successfully.' });
    }
    res.status(404).json({ message: 'History entry not found.' });
  } catch (error) {
    res.status(500).json({ message: 'Feedback update failed.', error: error.message });
  }
});

// Get conversion history
router.get('/history', async (req, res) => {
  try {
    let history = [];
    try {
      history = await History.find().sort({ createdAt: -1 }).limit(30);
    } catch (e) {
      console.warn('MongoDB history retrieval failed; returning empty list.');
    }
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving history', error: error.message });
  }
});

export default router;

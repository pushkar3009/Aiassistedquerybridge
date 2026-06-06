import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  nativeQuery: { type: String, required: true },
  language: { type: String, default: 'English' },
  schemaName: { type: String, required: true },
  generatedSQL: { type: String, required: true },
  explanation: { type: String, default: '' },
  optimizationTips: { type: String, default: '' },
  executionSuccess: { type: Boolean, default: null },
  executionTimeMs: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const History = mongoose.model('History', historySchema);
export default History;

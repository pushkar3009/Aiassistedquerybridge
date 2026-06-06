import mongoose from 'mongoose';

const columnSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  isPrimaryKey: { type: Boolean, default: false },
  isForeignKey: { type: Boolean, default: false },
  referencesTable: { type: String, default: '' },
  referencesColumn: { type: String, default: '' },
  description: { type: String, default: '' }
});

const tableSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  columns: [columnSchema]
});

const dbSchemaProfile = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  isPreloaded: { type: Boolean, default: false },
  tables: [tableSchema],
  sampleData: { type: mongoose.Schema.Types.Mixed, default: {} }, // Mock data for client-side SQLite load
  createdAt: { type: Date, default: Date.now }
});

const SchemaProfile = mongoose.model('SchemaProfile', dbSchemaProfile);
export default SchemaProfile;

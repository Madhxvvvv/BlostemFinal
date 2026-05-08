import mongoose from 'mongoose';

const citationSchema = new mongoose.Schema({
  url: String,
  snippet: String,
}, { _id: false });

const sectionSchema = new mongoose.Schema({
  label: String,
  content: String,
  citations: [citationSchema],
}, { _id: false });

const battlecardDocSchema = new mongoose.Schema({
  competitor: { type: String, required: true, index: true },
  generatedAt: { type: Date, default: Date.now },
  elapsedMs: { type: Number },
  sections: { type: Map, of: sectionSchema },
}, { timestamps: true });

export default mongoose.model('Battlecard', battlecardDocSchema);
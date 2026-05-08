import mongoose from 'mongoose';

const battlecardDocSchema = new mongoose.Schema({
  competitor: { type: String, required: true, index: true },
  elapsedMs: { type: Number },
  overview: { type: mongoose.Schema.Types.Mixed },
  core_product: { type: mongoose.Schema.Types.Mixed },
  pricing: { type: mongoose.Schema.Types.Mixed },
  recent_launches: { type: mongoose.Schema.Types.Mixed },
  customer_sentiment: { type: mongoose.Schema.Types.Mixed },
  our_vs_them: { type: mongoose.Schema.Types.Mixed },
  objection_handlers: { type: mongoose.Schema.Types.Mixed },
  citations: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

export default mongoose.model('Battlecard', battlecardDocSchema);
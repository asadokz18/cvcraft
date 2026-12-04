import mongoose from 'mongoose';

const { Mixed } = mongoose.Schema.Types;

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    icon: { type: String, default: 'Briefcase' }, // Lucide icon name rendered by the frontend
    color: { type: String, default: '#4f46e5' },
    group: { type: String, default: 'Other' }, // used for filtering: Development, Design, Marketing, Content, Media, Data, Business
    description: { type: String, default: '', maxlength: 400 },
    skills: {
      technical: { type: [String], default: [] },
      professional: { type: [String], default: [] },
      soft: { type: [String], default: [] },
    },
    summaries: { type: [String], default: [] },
    objectives: { type: [String], default: [] },
    experienceExamples: { type: [Mixed], default: [] }, // [{ title, bullets: [] }]
    projectConfig: { type: Mixed, default: {} }, // labels for the dynamic project/portfolio section
    recommendedSections: { type: [String], default: [] },
    recommendedTemplates: { type: [String], default: [] }, // template slugs
    highlightFields: { type: [String], default: [] }, // personal fields to emphasise (e.g. github)
    tips: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Category || mongoose.model('Category', categorySchema);

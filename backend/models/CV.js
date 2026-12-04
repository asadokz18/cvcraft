import mongoose from 'mongoose';

const { Mixed } = mongoose.Schema.Types;

/**
 * Flexible CV document. Section entries are stored as Mixed so new fields / sections
 * can be added from the frontend without schema migrations.
 */
const cvSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Untitled CV', trim: true, maxlength: 100 },
    category: { type: String, required: true, lowercase: true, trim: true }, // category slug
    template: { type: String, required: true, lowercase: true, trim: true }, // template slug
    personal: { type: Mixed, default: {} },
    summary: { type: Mixed, default: {} }, // { professionalSummary, careerObjective, introduction }
    experience: { type: [Mixed], default: [] },
    education: { type: [Mixed], default: [] },
    skills: { type: Mixed, default: { technical: [], professional: [], soft: [] } },
    projects: { type: [Mixed], default: [] },
    certifications: { type: [Mixed], default: [] },
    languages: { type: [Mixed], default: [] },
    additional: { type: Mixed, default: {} }, // awards, volunteer, internships, publications, references, hobbies, memberships
    enabledSections: { type: [String], default: [] }, // optional sections switched on by the user
    customization: { type: Mixed, default: {} }, // fonts, colors, spacing, sectionOrder, hiddenSections, columns...
    downloads: { type: Number, default: 0 },
    lastEditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, minimize: false }
);

cvSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.models.CV || mongoose.model('CV', cvSchema);

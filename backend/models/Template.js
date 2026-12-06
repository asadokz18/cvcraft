import mongoose from 'mongoose';

/** Layout renderers implemented in frontend/src/templates. Admin-created templates pick one of these. */
export const TEMPLATE_LAYOUTS = [
  'modern', 'classic', 'elegant', 'minimal', 'sidebar', 'twocolumn', 'ats',
  'creative', 'executive', 'timeline', 'compact', 'academic', 'developer',
  'pill-sidebar', 'curved-sidebar', 'sage-organic', 'arch-header',
];

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', maxlength: 300 },
    style: { type: String, default: 'Modern', trim: true }, // design-style filter label
    layout: { type: String, enum: TEMPLATE_LAYOUTS, required: true },
    columns: { type: Number, enum: [1, 2], default: 1 },
    categories: { type: [String], default: [] }, // category slugs; empty = suitable for all
    tags: { type: [String], default: [] },
    isPremium: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isAtsFriendly: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    defaults: {
      primaryColor: { type: String, default: '#2563eb' },
      backgroundColor: { type: String, default: '#ffffff' },
      textColor: { type: String, default: '#1f2937' },
      headingColor: { type: String, default: '#111827' },
      sidebarColor: { type: String, default: '' },
      fontFamily: { type: String, default: 'Inter' },
      fontSize: { type: Number, default: 10 },
      sidebarPosition: { type: String, enum: ['left', 'right'], default: 'left' },
      sectionOrder: { type: [String], default: undefined },
    },
    order: { type: Number, default: 0 },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Template || mongoose.model('Template', templateSchema);

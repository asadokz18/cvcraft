import mongoose from 'mongoose';

/** Singleton document with website-wide settings and global counters. */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    siteName: { type: String, default: 'CVCraft' },
    tagline: { type: String, default: 'Build Your CV. Shape Your Future.' },
    supportEmail: { type: String, default: 'asadokz18@gmail.com' },
    emailFrom: { type: String, default: 'CVCraft <asadokz18@gmail.com>' },
    smtpHost: { type: String, default: 'smtp.gmail.com' },
    smtpPort: { type: Number, default: 587 },
    smtpUser: { type: String, default: '' },
    smtpPass: { type: String, default: '', select: false },
    announcement: { type: String, default: '' },
    monetizationEnabled: { type: Boolean, default: false },
    allowGuestBuilder: { type: Boolean, default: true },
    allowRegistration: { type: Boolean, default: true },
    aiSuggestionsEnabled: { type: Boolean, default: true },
    totalDownloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

settingsSchema.statics.getSingleton = async function getSingleton() {
  return this.findOneAndUpdate({ key: 'global' }, { $setOnInsert: { key: 'global' } }, { upsert: true, new: true });
};

export default mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

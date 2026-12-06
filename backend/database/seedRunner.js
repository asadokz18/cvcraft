import Category from '../models/Category.js';
import Template from '../models/Template.js';
import Settings from '../models/Settings.js';
import User from '../models/User.js';
import categories from './data/categories.js';
import templates from './data/templates.js';

/** Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD if it does not exist yet. */
export const ensureAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const existing = await User.findOne({ $or: [{ email: ADMIN_EMAIL.toLowerCase() }, { role: 'admin' }] });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return;
  }
  await User.create({ name: ADMIN_NAME || 'Administrator', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin', isVerified: true, plan: 'premium' });
  console.log(`👤 Admin account created for ${ADMIN_EMAIL}`);
};

/** Seeds categories/templates only when collections are empty (safe on every cold start). */
export const ensureSeedData = async () => {
  try {
    const existingCategorySlugs = new Set(await Category.distinct('slug'));
    const missingCategories = categories.filter((c) => !existingCategorySlugs.has(c.slug));
    if (missingCategories.length) {
      await Category.insertMany(missingCategories);
      console.log(`🌱 Seeded ${missingCategories.length} category(s)`);
    }
    const existingTemplateSlugs = new Set(await Template.distinct('slug'));
    const missingTemplates = templates.filter((tpl) => !existingTemplateSlugs.has(tpl.slug));
    if (missingTemplates.length) {
      await Template.insertMany(missingTemplates);
      console.log(`🌱 Seeded ${missingTemplates.length} template(s)`);
    }
    await Settings.getSingleton();
    await ensureAdmin();
  } catch (err) {
    console.error('Seed check failed:', err.message);
  }
};

/** Full upsert (used by `npm run seed`) – refreshes built-in data without deleting custom records. */
export const upsertSeedData = async () => {
  for (const c of categories) await Category.updateOne({ slug: c.slug }, { $set: c }, { upsert: true });
  for (const tpl of templates) await Template.updateOne({ slug: tpl.slug }, { $set: tpl }, { upsert: true });
  await Settings.getSingleton();
  await ensureAdmin();
  console.log(`🌱 Upserted ${categories.length} categories and ${templates.length} templates`);
};

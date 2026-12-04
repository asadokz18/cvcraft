import { useCatalog } from '../context/CatalogContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

/** Basic privacy policy / terms. Review with a legal professional before launch. */
export default function Legal({ kind }) {
  const { settings } = useCatalog();
  const privacy = kind === 'privacy';
  useDocumentTitle(privacy ? 'Privacy Policy' : 'Terms of Service');
  const sections = privacy ? [
    ['What we collect', 'Your account details (name, email, hashed password) and the CV content you choose to save. Guest drafts stay in your own browser and are not sent to our servers until you save them to an account.'],
    ['How we use it', 'Only to provide the service: storing and rendering your CVs, sending account emails (verification and password resets) and counting downloads in aggregate.'],
    ['Images', 'Profile photos you upload are stored with our image provider and are only used in your CVs.'],
    ['Your control', 'You can edit or delete any CV at any time, and permanently delete your account and all its CVs from Account Settings.'],
    ['Contact', `Questions? Email ${settings.supportEmail}.`],
  ] : [
    ['Using CVCraft', 'You may use CVCraft to create CVs for yourself. You are responsible for the accuracy of the information in your CV.'],
    ['Honest content', 'Suggestions are editable starting points. Do not present experience, qualifications or achievements you do not have.'],
    ['Your content', 'You own your CV content. You grant us permission to store and process it only to provide the service.'],
    ['Accounts', 'Keep your password secure. We may suspend accounts that abuse the service.'],
    ['Contact', `Questions? Email ${settings.supportEmail}.`],
  ];
  return (
    <article className="container-page max-w-3xl py-14">
      <h1 className="text-4xl font-extrabold">{privacy ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="mt-2 text-sm text-ink-400">{settings.siteName}</p>
      <div className="mt-8 space-y-6">
        {sections.map(([h, t]) => <section key={h}><h2 className="text-xl font-bold">{h}</h2><p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{t}</p></section>)}
      </div>
    </article>
  );
}

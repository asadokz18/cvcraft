import EntryList, { ConfigFields } from '../EntryList';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { useBuilder } from '../../../context/BuilderContext';
import { emptyCertification } from '../../../utils/cvSchema';
import { formatMonth } from '../../../utils/format';

const FIELDS = [
  { key: 'name', label: 'Certification name', required: true, full: true, placeholder: 'Enter certification name' },
  { key: 'issuer', label: 'Issuing organization', full: true, placeholder: 'Enter issuing organization' },
  { key: 'issueDate', label: 'Issue date', type: 'month' },
  { key: 'expiryDate', label: 'Expiry date (optional)', type: 'month' },
  { key: 'url', label: 'Certificate URL', type: 'url', full: true, placeholder: 'Enter certificate URL' },
];

export default function CertificationsStep() {
  const { cv, update } = useBuilder();
  return (
    <div>
      <StepHeader title="Certifications" text="Professional certificates and licences that support your application." tips={STEP_TIPS.certifications} />
      <EntryList
        items={cv.certifications}
        onChange={(v) => update('certifications', v)}
        create={emptyCertification}
        noun="certification"
        addLabel="Add certification"
        emptyText="No certifications added yet."
        summary={(c) => ({ title: c.name, subtitle: [c.issuer, formatMonth(c.issueDate)].filter(Boolean).join(' · ') })}
        renderFields={(item, set) => <ConfigFields fields={FIELDS} item={item} set={set} />}
      />
    </div>
  );
}

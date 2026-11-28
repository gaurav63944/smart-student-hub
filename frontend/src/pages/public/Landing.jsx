import { BadgeCheck, FileCheck2, GraduationCap, School } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Seal } from '../../components/common/Logo';

const roles = [
  { icon: GraduationCap, title: 'Students', text: 'Log workshops, internships, projects and competitions with the certificate attached, then follow each one through review.' },
  { icon: FileCheck2, title: 'Faculty', text: 'Review submissions with the evidence in front of you, record feedback, and award credits by your institution’s rules.' },
  { icon: School, title: 'Institutions', text: 'See participation and verified outcomes across departments, ready for accreditation reporting.' },
];

function RecordPreview() {
  return (
    <div className="rounded-xl border border-ink-100 bg-white shadow-sm" aria-label="Example of a verified record">
      <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3">
        <span className="text-sm font-semibold">Verified record</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ok-600">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Faculty approved
        </span>
      </div>
      <dl className="divide-y divide-ink-100 text-sm">
        {[
          ['Activity', 'State-level hackathon, 1st place'],
          ['Category', 'Competitions'],
          ['Evidence', 'Certificate (PDF) attached'],
          ['Credits', 'Awarded by reviewing faculty'],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 px-5 py-3">
            <dt className="text-ink-500">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-3 rounded-b-xl bg-seal-100 px-5 py-3 text-xs text-ink-800">
        <Seal className="h-6 w-6 shrink-0" />
        Only approved records count toward credits, resumes and reports.
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Every achievement, verified once and trusted everywhere.</h1>
          <p className="mt-5 max-w-lg text-lg text-ink-700">
            Smart Student Hub keeps a student’s academic and extracurricular record in one place, checked by faculty and ready for resumes, portfolios and institutional reports.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/register" variant="seal">Create your account</Button>
            <Button to="/login" variant="secondary">Log in</Button>
          </div>
        </div>
        <RecordPreview />
      </section>

      <section className="border-t border-ink-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold">Built for the people who make a record count</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {roles.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="h-6 w-6 text-ink-700" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-ink-700">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

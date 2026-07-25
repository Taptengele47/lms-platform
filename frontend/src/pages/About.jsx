export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-ink-900">About LearnHub</h1>
      <p className="mt-4 text-ink-700">
        LearnHub connects learners in over 190 countries with instructors who
        teach the skills employers are actually hiring for — from software
        engineering and data science to design, finance, and languages.
      </p>
      <p className="mt-4 text-ink-700">
        Every course is built around practical projects, real feedback, and a
        certificate you can show for it. Whether you're switching careers or
        sharpening a skill you already have, LearnHub is built to get you
        there faster.
      </p>
      <div className="mt-10 grid grid-cols-3 gap-6 text-center">
        {[
          { label: 'Learners', value: '2M+' },
          { label: 'Courses', value: '40K+' },
          { label: 'Countries', value: '190+' },
        ].map((s) => (
          <div key={s.label}>
            <p className="font-display text-2xl font-semibold text-forest-600">{s.value}</p>
            <p className="text-xs text-ink-500">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

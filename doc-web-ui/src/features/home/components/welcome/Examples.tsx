const GROUPS = [
  {
    title: 'On your first day',
    questions: ['How do I run it locally?', 'How do I get access?', 'What equipment do I get?'],
  },
  {
    title: 'When you know the code, but not this project',
    questions: ['How do we deploy?', 'Why did we choose this database?', 'What do I check when a deployment fails?'],
  },
]

export function Examples() {
  return (
    <section aria-labelledby="examples">
      <h2 id="examples" className="text-2xl font-semibold tracking-tight">
        What you can ask
      </h2>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {GROUPS.map(({ title, questions }) => (
          <div key={title}>
            <h3 className="font-medium">{title}</h3>
            <ul className="mt-3 flex flex-col items-start gap-2">
              {questions.map((question) => (
                <li key={question} className="rounded-2xl bg-muted px-4 py-2.5">
                  {question}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">It can answer these when a guide about them is uploaded.</p>
    </section>
  )
}

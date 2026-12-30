const STEPS = [
  {
    title: 'Your team uploads the guides',
    text: 'Setup guides, architecture notes, runbooks and company rules, as PDFs.',
  },
  {
    title: 'You ask in your own words',
    text: 'You do not need to know the file name, or the words that the guide uses.',
  },
  {
    title: 'You get an answer with its page',
    text: 'Every answer names the file and the page it comes from, so you can read the original.',
  },
]

export function Steps() {
  return (
    <section aria-labelledby="steps">
      <h2 id="steps" className="text-2xl font-semibold tracking-tight">
        How it works
      </h2>
      <ol className="mt-6 grid gap-8 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title}>
            <span aria-hidden="true" className="text-3xl font-semibold text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <h3 className="mt-2 font-medium">{title}</h3>
            <p className="mt-1 text-pretty text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

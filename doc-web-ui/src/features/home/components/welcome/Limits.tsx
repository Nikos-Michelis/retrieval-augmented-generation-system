// Every line describes what the app does now. Check them again when the login (RAG-21) or the AI provider changes.
const LIMITS = [
  {
    title: 'It knows only the uploaded guides',
    text: 'It does not read your code, your tickets or your chats. When the guides do not have the answer, it says so.',
  },
  {
    title: 'It can be wrong',
    text: 'An AI model writes the answer. Open the page it names before you rely on it.',
  },
  {
    title: 'It uses OpenAI',
    text: 'The text of the uploaded guides goes to OpenAI to make it searchable. When you ask, OpenAI gets your question and the passages that match it.',
  },
  {
    title: 'It has no private documents',
    text: 'Everyone who uses the app can read every document. Do not upload a file that only some people may see.',
  },
]

export function Limits() {
  return (
    <section aria-labelledby="limits">
      <h2 id="limits" className="text-2xl font-semibold tracking-tight">
        Good to know
      </h2>
      <dl className="mt-6 divide-y border-y">
        {LIMITS.map(({ title, text }) => (
          <div key={title} className="grid gap-1 py-4 md:grid-cols-[2fr_3fr] md:gap-8">
            <dt className="font-medium">{title}</dt>
            <dd className="text-pretty text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

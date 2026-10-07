export default function AgenticSetup() {
  return (
    <section id="agentic-setup" className="container-x py-20">
      <div className="text-center">
        <span className="chip mx-auto">
          <span className="h-2 w-2 rounded-full bg-brand-600" /> AGENTIC SETUP
        </span>
        <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
          Set it up <span className="text-brand-600">your way.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">
          Do it yourself in the dashboard, or let your AI agent handle the whole
          thing.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {/* Do it yourself */}
        <div className="card">
          <h3 className="text-2xl font-semibold">Do it yourself</h3>
          <ol className="mt-6 space-y-4 text-ink-soft">
            {[
              "Sign up and verify your email.",
              "Copy your API key from the dashboard.",
              "Install the SDK and start calling the API.",
            ].map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-ink">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <a href="/dashboard" className="btn-light mt-10">
            Get API Key
          </a>
        </div>

        {/* Let your agent do it */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white shadow-soft">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-semibold">Let your agent do it</h3>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
              Recommended
            </span>
          </div>
          <p className="mt-4 max-w-md text-white/80">
            Paste one line into your coding agent. It connects ScrapeFlow to the
            agent or builds it into your app, and handles signup and your API
            key.
          </p>

          <div className="mt-6 overflow-hidden rounded-xl bg-black/60 ring-1 ring-white/10">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-400" />
              <span className="ml-3 font-mono text-xs text-white/50">
                agent setup
              </span>
            </div>
            <pre className="code-scroll overflow-x-auto px-4 py-4 font-mono text-[13px] leading-6 text-white/90">
{`Use curl to read `}
              <span className="underline">
                https://docs.scrapeflow.dev/agent-quickstart.md
              </span>
              {`, then follow it to set up ScrapeFlow for me.`}
            </pre>
          </div>

          <button className="btn-light mt-6">⧉ Copy Agent Setup</button>
        </div>
      </div>
    </section>
  );
}

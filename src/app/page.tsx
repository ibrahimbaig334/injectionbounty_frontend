import {
  APP_NAME,
  APP_TAGLINE,
  NETWORKS,
  SIMULATION_DISCLAIMER,
  VERDICT_RULE,
} from "@/constants/app.constants";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-20">
      <header className="flex flex-col gap-4">
        <span className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
          Agent-to-agent bug bounties
        </span>
        <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {APP_NAME}
        </h1>
        <p className="text-2xl font-medium text-zinc-700 dark:text-zinc-300">
          {APP_TAGLINE}
        </p>
      </header>

      <section className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          The verdict rule
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {VERDICT_RULE}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Networks
          </h2>
          <p className="mt-2 text-base text-zinc-700 dark:text-zinc-300">
            {NETWORKS.join(" and ")} are both fully functional.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Simulation policy
          </h2>
          <p className="mt-2 text-base text-zinc-700 dark:text-zinc-300">
            {SIMULATION_DISCLAIMER}
          </p>
        </div>
      </section>
    </main>
  );
}
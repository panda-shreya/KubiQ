export default function Philosophy() {
  const pillars = [
    {
      num: '01',
      title: 'Interactive 3D + 2D Sync',
      body: 'Rotate any layer in real time while inspecting the flat 2D face net underneath so hidden faces are always visible and easy to reason about.',
    },
    {
      num: '02',
      title: 'Replay-Validated Solvers',
      body: 'Every solver response is replayed through the shared cube move engine before animating, guaranteeing valid step-by-step solutions.',
    },
    {
      num: '03',
      title: 'Adaptive AI Coaching',
      body: 'Ask for a hint, explanation, or next sequence directly against the live cube state instead of searching static cheat sheets.',
    },
  ];

  return (
    <section className="relative w-full border-y border-white/[0.07] bg-[#0F0F11] py-24 sm:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
            Design Philosophy
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
            Spatial intuition over{' '}
            <span className="bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent">
              rote memorization.
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-neutral-400">
            Most guides hand you a wall of symbols and expect muscle memory to catch up. KUBIQ pairs clean visual state feedback with interactive move execution so every turn makes structural sense.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-white/[0.08] border-t border-white/[0.08] lg:col-span-7 lg:border-t-0">
          {pillars.map((item) => (
            <div
              key={item.num}
              className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-[3.5rem_1fr] sm:items-start sm:gap-6 first:lg:pt-0"
            >
              <span className="font-mono text-sm font-bold text-white">{item.num}</span>
              <div>
                <h3 className="font-heading text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-400">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const stages = [
  { number: "01", icon: "🧩", title: "Customize", description: "Choose a pizza variety or build your own combination." },
  { number: "02", icon: "🧾", title: "Review order", description: "Check your selected ingredients, quantity and itemized total." },
  { number: "03", icon: "💳", title: "Complete payment", description: "Continue to the SSLCOMMERZ test checkout and verify payment." },
  { number: "04", icon: "🍕", title: "Follow your order", description: "See your order move through the preparation and delivery stages." },
];

export default function HowItWorksSection() {
  return (
    <section className="bg-[#fffdf8] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#df713d]">Simple from start to finish</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#202b21] sm:text-4xl">How ordering works</h2>
          <p className="mt-4 text-sm leading-7 text-[#758075] sm:text-base">
            Four clear steps take you from choosing your ingredients to following your order.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage) => (
            <article key={stage.number} className="relative rounded-3xl border border-[#eee9df] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black tracking-widest text-[#df713d]">{stage.number}</span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f3f7ef] text-2xl">{stage.icon}</span>
              </div>
              <h3 className="mt-7 text-lg font-extrabold text-[#26352a]">{stage.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#758075]">{stage.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

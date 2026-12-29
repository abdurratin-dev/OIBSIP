import Link from "next/link";

const steps = [
  { number: "01", title: "Choose a base", detail: "Select exactly one available pizza base." },
  { number: "02", title: "Pick a sauce", detail: "Choose one sauce for your pizza." },
  { number: "03", title: "Add cheese", detail: "Select one cheese type." },
  { number: "04", title: "Add vegetables", detail: "Choose as many available vegetables as you like, or skip them." },
];

export default function CustomPizzaSection() {
  return (
    <section className="bg-[#f3f7ef] py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#1e713b] p-8 text-white sm:p-12">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[28px] border-white/10" />
          <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-[#e7a45c]/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
              Make it yours
            </span>
            <div className="mt-10 text-8xl" aria-hidden="true">🍕</div>
            <h2 className="mt-7 text-3xl font-black leading-tight sm:text-4xl">
              A pizza made just the way you like it.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
              Build your own combination using the available ingredients in our menu.
            </p>
            <Link href="/pizza-builder" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#1e713b] transition hover:bg-[#fff0d8]">
              Start customizing <span className="ml-2" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#df713d]">Your choice, your recipe</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#202b21] sm:text-4xl">Build your own pizza</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#758075] sm:text-base">
            The builder keeps the required choices clear and updates the order summary as selections change.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {steps.map((step) => (
              <div key={step.number} className="rounded-2xl border border-[#e3e9df] bg-white p-5">
                <span className="text-xs font-black tracking-widest text-[#df713d]">{step.number}</span>
                <h3 className="mt-3 font-extrabold text-[#26352a]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#758075]">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

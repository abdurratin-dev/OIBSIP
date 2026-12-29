import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_35%,#fce5c4_0,transparent_32%),linear-gradient(120deg,#fffaf0,#fffdf8_55%,#f1f8ef)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 md:py-28">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dce9d8] bg-white/80 px-4 py-2 text-sm font-semibold text-[#28733d] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#e66b35]" />
            Freshly prepared, made your way
          </span>
          <h1 className="mt-7 text-5xl font-black leading-[1.08] tracking-tight text-[#19251b] sm:text-6xl lg:text-7xl">
            Your pizza.
            <span className="block text-[#238044]">Your perfect</span>
            slice.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#687268] sm:text-lg">
            Choose from our pizza varieties or create a custom pizza with the
            base, sauce, cheese and vegetables you love.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/pizza-builder"
              className="rounded-full bg-[#238044] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-0.5 hover:bg-[#196b36]"
            >
              Build your pizza <span aria-hidden="true">↗</span>
            </Link>
            <Link
              href="#pizza-varieties"
              className="rounded-full border border-[#d9dfd5] bg-white px-7 py-3.5 text-sm font-bold text-[#26352a] transition hover:border-[#238044] hover:text-[#238044]"
            >
              Explore pizzas
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-[#e8e9df] pt-6 text-sm text-[#667267]">
            <span><strong className="text-[#238044]">01</strong> Choose your pizza</span>
            <span><strong className="text-[#238044]">02</strong> Customize it</span>
            <span><strong className="text-[#238044]">03</strong> Place your order</span>
          </div>
        </div>

        <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center">
          <div className="absolute inset-[8%] rounded-full border border-dashed border-[#d8c49e]" />
          <div className="absolute inset-[15%] rounded-full bg-[#f5dfb8] shadow-[0_25px_65px_rgba(83,55,20,0.16)]" />
          <div className="absolute inset-[19%] rounded-full border-[12px] border-[#d99b4c] bg-[#f7d889]" />
          <div className="absolute inset-[25%] rounded-full border-[5px] border-[#b94f2b] bg-[#e9a44f]" />
          <div className="absolute inset-[31%] rounded-full bg-[radial-gradient(circle_at_25%_30%,#fff2c9_0_5%,transparent_6%),radial-gradient(circle_at_70%_25%,#fff2c9_0_5%,transparent_6%),radial-gradient(circle_at_45%_68%,#fff2c9_0_5%,transparent_6%),radial-gradient(circle_at_78%_72%,#fff2c9_0_5%,transparent_6%),#e9b75e]" />
          <span className="absolute left-[5%] top-[17%] grid h-16 w-16 place-items-center rounded-2xl border border-white bg-white text-3xl shadow-xl">🍅</span>
          <span className="absolute right-[2%] top-[30%] grid h-16 w-16 place-items-center rounded-2xl border border-white bg-white text-3xl shadow-xl">🧀</span>
          <span className="absolute bottom-[13%] left-[7%] grid h-16 w-16 place-items-center rounded-2xl border border-white bg-white text-3xl shadow-xl">🌿</span>
          <span className="absolute bottom-[8%] right-[10%] grid h-16 w-16 place-items-center rounded-2xl border border-white bg-white text-3xl shadow-xl">🍕</span>
          <div className="absolute bottom-[4%] right-[1%] rounded-2xl bg-[#1f713b] px-4 py-3 text-sm font-bold text-white shadow-xl">
            Made fresh for you
          </div>
        </div>
      </div>
    </section>
  );
}

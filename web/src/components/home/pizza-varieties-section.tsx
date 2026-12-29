import Link from "next/link";

function formatPrice(price : number, currency = "BDT") {
  if (price === undefined || price === null) return "Price shown at checkout";
  return `${currency === "BDT" ? "৳" : ""}${price}`;
}

function PizzaCard({ pizza }) {
  const unavailable = pizza.isAvailable === false || pizza.is_available === false;

  return (
    <article className="group overflow-hidden rounded-3xl border border-[#ece9df] bg-white shadow-[0_8px_30px_rgba(37,48,35,0.04)] transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative grid h-48 place-items-center overflow-hidden bg-[radial-gradient(circle_at_center,#f7e2bd,#f5eee2)]">
        <span className="text-7xl transition duration-300 group-hover:scale-110" aria-hidden="true">🍕</span>
        {unavailable && (
          <span className="absolute left-4 top-4 rounded-full bg-[#343a34] px-3 py-1 text-xs font-bold text-white">
            Unavailable
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-extrabold text-[#202b21]">{pizza.name}</h3>
        {pizza.description && (
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-[#758075]">
            {pizza.description}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="font-extrabold text-[#238044]">
            {formatPrice(pizza.price)}
          </span>
          <Link
            href={unavailable ? "#" : `/pizza-builder?variety=${pizza._id || pizza.id}`}
            aria-disabled={unavailable}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              unavailable
                ? "pointer-events-none bg-gray-100 text-gray-400"
                : "bg-[#edf6eb] text-[#23763e] hover:bg-[#238044] hover:text-white"
            }`}
          >
            Customize
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PizzaVarietiesSection({ pizzas = [] }) {
  return (
    <section id="pizza-varieties" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#df713d]">Find your favourite</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#202b21] sm:text-4xl">Explore our pizzas</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#758075] sm:text-base">
              Browse the available varieties and customize your selection before ordering.
            </p>
          </div>
          <Link href="/pizza-builder" className="text-sm font-bold text-[#238044] hover:underline">
            Create a custom pizza ↗
          </Link>
        </div>

        {pizzas.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pizzas.map((pizza) => (
              <PizzaCard key={pizza._id || pizza.id} pizza={pizza} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-[#d8dfd3] bg-[#f8faf5] px-6 py-12 text-center">
            <span className="text-4xl" aria-hidden="true">🍕</span>
            <h3 className="mt-4 text-lg font-extrabold text-[#26352a]">Pizza menu is getting ready</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#758075]">
              Available pizza varieties will appear here when the catalog API is connected and menu data is seeded.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

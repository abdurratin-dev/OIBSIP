import Link from "next/link";

const statuses = [
  { label: "Order Received", state: "done" },
  { label: "In Kitchen", state: "current" },
  { label: "Sent to Delivery", state: "next" },
];

export default function OrderTrackingSection() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 overflow-hidden rounded-[2rem] bg-[#202b21] p-8 text-white sm:p-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f0a36b]">Stay in the loop</p>
          <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Your order journey, made clear.</h2>
          <p className="mt-4 text-sm leading-7 text-white/65 sm:text-base">
            Follow your own order as its status moves from received, to preparation, and then to delivery.
          </p>
          <Link href="/orders" className="mt-7 inline-flex rounded-full bg-[#f0a36b] px-6 py-3 text-sm font-extrabold text-[#202b21] transition hover:bg-[#ffc18f]">
            View my orders ↗
          </Link>
        </div>
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Order progress</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">3 stages</span>
          </div>
          <div className="mt-7 space-y-5">
            {statuses.map((status, index) => (
              <div key={status.label} className="flex items-center gap-4">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black ${
                  status.state === "done" ? "bg-[#79bd83] text-[#17351d]" :
                  status.state === "current" ? "bg-[#f0a36b] text-[#352013]" :
                  "border border-white/20 text-white/45"
                }`}>
                  {status.state === "done" ? "✓" : index + 1}
                </span>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${status.state === "next" ? "text-white/45" : "text-white"}`}>{status.label}</p>
                </div>
                {status.state === "current" && <span className="text-xs font-semibold text-[#f0a36b]">In progress</span>}
              </div>
            ))}
          </div>
          <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-5 text-white/45">
            Preview of the order lifecycle. Actual progress is shown from your order status.
          </p>
        </div>
      </div>
    </section>
  );
}

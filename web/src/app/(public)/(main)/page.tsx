import CustomPizzaSection from "@/components/home/custom-pizza-section";
import HeroSection from "@/components/home/hero-section";
import HowItWorksSection from "@/components/home/how-it-works-section";
import OrderTrackingSection from "@/components/home/order-tracking-section";
import PizzaVarietiesSection from "@/components/home/pizza-varieties-section";

export default function HomePage({ pizzaVarieties = [] }) {
  return (
    <main className="overflow-hidden bg-[#fffdf8] text-[#20251f]">
      <div className="h-19" />
      <HeroSection />
      <PizzaVarietiesSection pizzas={pizzaVarieties} />
      <CustomPizzaSection />
      <HowItWorksSection />
      <OrderTrackingSection />
    </main>
  );
}

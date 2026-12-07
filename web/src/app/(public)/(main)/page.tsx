import { Hero } from '@/components/hero';
import { DealsSection } from '@/components/deals-section';

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 dark:bg-black">
      <Hero />
      <DealsSection />
    </div>
  );
}

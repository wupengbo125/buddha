import { Nav } from '@/components/Nav';
import { ChantClient } from '@/components/ChantClient';

export default function HomePage() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Nav />
      <ChantClient />
    </div>
  );
}

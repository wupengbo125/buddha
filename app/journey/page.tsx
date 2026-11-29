import { Nav } from '@/components/Nav';
import { JourneyClient } from '@/components/JourneyClient';

export default function JourneyPage() {
  return <div className="flex min-h-[100dvh] flex-col"><Nav /><JourneyClient /></div>;
}

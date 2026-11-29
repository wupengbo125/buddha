import { Nav } from '@/components/Nav';
import { SettingsClient } from '@/components/SettingsClient';

export default function SettingsPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Nav />
      <SettingsClient />
    </div>
  );
}

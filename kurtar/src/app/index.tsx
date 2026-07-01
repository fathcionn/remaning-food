import { Splash } from '@/components/Splash';

// Entry route. The root guard in _layout.tsx redirects to the correct group
// based on auth status + role; this just shows the brand splash meanwhile.
export default function Index() {
  return <Splash />;
}

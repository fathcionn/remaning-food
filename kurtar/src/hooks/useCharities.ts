import { useEffect, useState } from 'react';

import { listenCharities } from '@/lib/firebase/charities';
import { Charity } from '@/types/models';

export function useCharities() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = listenCharities((items) => {
      setCharities(items);
      setLoading(false);
    });
    return unsub;
  }, []);

  return { charities, loading };
}

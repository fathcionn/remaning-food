import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { Charity } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

export function listenCharities(cb: (items: Charity[]) => void, onError?: (e: Error) => void) {
  if (DEMO_MODE) return demo.listenCharities(cb);
  return onSnapshot(
    collection(db, 'charities'),
    (snap) => cb(snap.docs.map((d) => withId<Charity>(d))),
    onError,
  );
}

// Hand an unsold/expired deal off to a charity instead of wasting it.
export async function donateOffer(offerId: string, charityId: string): Promise<void> {
  if (DEMO_MODE) return demo.donateOffer(offerId, charityId);
  await updateDoc(doc(db, 'offers', offerId), { donatedTo: charityId, status: 'ended' });
}

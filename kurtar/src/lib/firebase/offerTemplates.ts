import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

import * as demo from '@/lib/demo/backend';
import { OfferTemplate } from '@/types/models';

import { DEMO_MODE, db } from './config';
import { withId } from './helpers';

export type NewOfferTemplate = Omit<OfferTemplate, 'id' | 'createdAt' | 'active'>;

export async function createOfferTemplate(data: NewOfferTemplate): Promise<string> {
  if (DEMO_MODE) return demo.createOfferTemplate(data);
  const ref = doc(collection(db, 'offerTemplates'));
  const template: OfferTemplate = { id: ref.id, active: true, createdAt: Date.now(), ...data };
  await setDoc(ref, template);
  return ref.id;
}

export function listenRestaurantTemplates(
  restaurantId: string,
  cb: (templates: OfferTemplate[]) => void,
  onError?: (e: Error) => void,
) {
  if (DEMO_MODE) return demo.listenRestaurantTemplates(restaurantId, cb);
  const q = query(
    collection(db, 'offerTemplates'),
    where('restaurantId', '==', restaurantId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<OfferTemplate>(d))), onError);
}

export async function setTemplateActive(id: string, active: boolean): Promise<void> {
  if (DEMO_MODE) return demo.setTemplateActive(id, active);
  await updateDoc(doc(db, 'offerTemplates', id), { active });
}

export async function deleteOfferTemplate(id: string): Promise<void> {
  if (DEMO_MODE) return demo.deleteOfferTemplate(id);
  await deleteDoc(doc(db, 'offerTemplates', id));
}

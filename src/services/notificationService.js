import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, requireFirebase } from '../firebase/config';
import { toTimestampMs } from '../utils/formatters';

export async function createNotification({
  recipientId,
  actorId,
  type = 'info',
  title,
  message,
  relatedJobId = '',
  relatedApplicationId = '',
}) {
  requireFirebase();
  const docRef = await addDoc(collection(db, 'notifications'), {
    recipientId,
    actorId,
    type,
    title,
    message,
    relatedJobId,
    relatedApplicationId,
    read: false,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function fetchUserNotifications(userId, maxCount = 30) {
  requireFirebase();
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAtMs: toTimestampMs(d.data().createdAt) || Date.now(),
    }));
  } catch {
    const fallbackQ = query(
      collection(db, 'notifications'),
      where('recipientId', '==', userId),
      limit(maxCount)
    );
    const snap = await getDocs(fallbackQ);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: toTimestampMs(d.data().createdAt) || Date.now(),
      }))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }
}

export async function markNotificationRead(notificationId) {
  requireFirebase();
  await updateDoc(doc(db, 'notifications', notificationId), { read: true });
}

export async function markAllNotificationsRead(notifications = []) {
  requireFirebase();
  const unread = notifications.filter((n) => !n.read);
  await Promise.all(unread.map((n) => updateDoc(doc(db, 'notifications', n.id), { read: true })));
}

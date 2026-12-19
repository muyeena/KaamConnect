import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, requireFirebase } from '../firebase/config';
import { createNotification } from './notificationService';
import { toTimestampMs } from '../utils/formatters';

function normalizeAppDoc(snap) {
  const data = snap.data();
  return {
    id: snap.id,
    ...data,
    appliedAtMs: toTimestampMs(data.appliedAt) || Date.now(),
  };
}

export async function applyToJob({ workerProfile, job, matchPercentage = null, note = '' }) {
  requireFirebase();

  if (!workerProfile?.uid) {
    throw new Error('Please log in as a worker to apply for jobs.');
  }
  if (job?.isDemo) {
    throw new Error('This is a sample demo listing. Post or browse live Firebase listings to submit real applications.');
  }

  // Deterministic document ID atomically prevents duplicate applications
  const applicationId = `${workerProfile.uid}_${job.id}`;
  const appRef = doc(db, 'applications', applicationId);
  const existing = await getDoc(appRef);

  if (existing.exists()) {
    const err = new Error('You have already applied for this job.');
    err.code = 'application/duplicate';
    throw err;
  }

  const payload = {
    workerId: workerProfile.uid,
    workerName: workerProfile.fullName || 'Skilled Worker',
    workerPhone: workerProfile.phone || '',
    workerLocation: workerProfile.location || '',
    workerSkills: workerProfile.skills || [],
    workerExperience: Number(workerProfile.experienceYears) || 0,
    workerExpectedWage: Number(workerProfile.expectedWage) || 0,
    workerPhotoURL: workerProfile.photoURL || '',
    jobId: job.id,
    jobTitle: job.title,
    jobCategory: job.category || '',
    jobLocation: job.location || '',
    jobWageMin: Number(job.wageMin) || 0,
    jobWageMax: Number(job.wageMax) || 0,
    employerId: job.employerId,
    employerName: job.employerName || 'Employer',
    matchPercentage: matchPercentage !== null ? Number(matchPercentage) : null,
    note: String(note || '').trim(),
    status: 'pending',
    appliedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(appRef, payload);

  // Notify employer in-app (non-blocking if rules/network delay occur)
  try {
    await createNotification({
      recipientId: job.employerId,
      actorId: workerProfile.uid,
      type: 'new_application',
      title: 'New Job Application',
      message: `${payload.workerName} applied for "${job.title}".`,
      relatedJobId: job.id,
      relatedApplicationId: applicationId,
    });
  } catch (err) {
    console.warn('Notification creation skipped:', err.message);
  }

  return { id: applicationId, ...payload, appliedAtMs: Date.now() };
}

export async function fetchWorkerApplications(workerId) {
  requireFirebase();
  try {
    const q = query(
      collection(db, 'applications'),
      where('workerId', '==', workerId),
      orderBy('appliedAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeAppDoc);
  } catch {
    const fallbackQ = query(collection(db, 'applications'), where('workerId', '==', workerId));
    const snap = await getDocs(fallbackQ);
    return snap.docs.map(normalizeAppDoc).sort((a, b) => b.appliedAtMs - a.appliedAtMs);
  }
}

export async function fetchEmployerApplications(employerId) {
  requireFirebase();
  try {
    const q = query(
      collection(db, 'applications'),
      where('employerId', '==', employerId),
      orderBy('appliedAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeAppDoc);
  } catch {
    const fallbackQ = query(collection(db, 'applications'), where('employerId', '==', employerId));
    const snap = await getDocs(fallbackQ);
    return snap.docs.map(normalizeAppDoc).sort((a, b) => b.appliedAtMs - a.appliedAtMs);
  }
}

export async function updateApplicationStatus({ application, newStatus, employerId, employerName }) {
  requireFirebase();
  if (!['pending', 'accepted', 'rejected'].includes(newStatus)) {
    throw new Error('Invalid application status.');
  }

  await updateDoc(doc(db, 'applications', application.id), {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });

  // Notify worker of status change
  try {
    const statusLabel =
      newStatus === 'accepted' ? 'Accepted 🎉' : newStatus === 'rejected' ? 'Not Selected' : 'Updated to Pending';
    await createNotification({
      recipientId: application.workerId,
      actorId: employerId,
      type: `application_${newStatus}`,
      title: `Application ${statusLabel}`,
      message: `${employerName || application.employerName} updated your application for "${application.jobTitle}" to ${newStatus}.`,
      relatedJobId: application.jobId,
      relatedApplicationId: application.id,
    });
  } catch (err) {
    console.warn('Worker notification skipped:', err.message);
  }
}

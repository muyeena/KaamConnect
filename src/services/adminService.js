import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, requireFirebase } from '../firebase/config';
import { toTimestampMs } from '../utils/formatters';

export async function fetchAdminOverview() {
  requireFirebase();
  const [usersSnap, workersSnap, employersSnap, jobsSnap, appsSnap, reportsSnap] =
    await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'workers')),
      getDocs(collection(db, 'employers')),
      getDocs(collection(db, 'jobs')),
      getDocs(collection(db, 'applications')),
      getDocs(collection(db, 'reports')),
    ]);

  const usersById = {};
  usersSnap.docs.forEach((d) => {
    usersById[d.id] = { id: d.id, ...d.data() };
  });

  const workers = workersSnap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    isBlocked: usersById[d.id]?.isBlocked === true,
  }));

  const employers = employersSnap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    isBlocked: usersById[d.id]?.isBlocked === true,
  }));

  const jobs = jobsSnap.docs
    .map((d) => ({
      id: d.id,
      ...d.data(),
      createdAtMs: toTimestampMs(d.data().createdAt),
    }))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);

  const applications = appsSnap.docs
    .map((d) => ({
      id: d.id,
      ...d.data(),
      appliedAtMs: toTimestampMs(d.data().appliedAt),
    }))
    .sort((a, b) => b.appliedAtMs - a.appliedAtMs);

  const reports = reportsSnap.docs
    .map((d) => ({
      id: d.id,
      ...d.data(),
      createdAtMs: toTimestampMs(d.data().createdAt),
    }))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);

  return {
    workers,
    employers,
    jobs,
    applications,
    reports,
    stats: {
      totalWorkers: workers.length,
      totalEmployers: employers.length,
      totalJobs: jobs.length,
      activeJobs: jobs.filter((j) => j.status === 'active').length,
      totalApplications: applications.length,
      openReports: reports.filter((r) => r.status === 'open').length,
      blockedAccounts: Object.values(usersById).filter((u) => u.isBlocked).length,
    },
  };
}

export async function toggleUserBlock(userId, shouldBlock) {
  requireFirebase();
  await updateDoc(doc(db, 'users', userId), {
    isBlocked: Boolean(shouldBlock),
    updatedAt: serverTimestamp(),
  });
}

export async function resolveReport(reportId, status = 'resolved') {
  requireFirebase();
  await updateDoc(doc(db, 'reports', reportId), {
    status,
    resolvedAt: serverTimestamp(),
  });
}

export async function adminDeleteJob(jobId) {
  requireFirebase();
  await deleteDoc(doc(db, 'jobs', jobId));
}

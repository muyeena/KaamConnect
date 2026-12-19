import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Flag,
  HardHat,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import {
  adminDeleteJob,
  fetchAdminOverview,
  resolveReport,
  toggleUserBlock,
} from '../services/adminService';
import { formatDate, formatWageRange } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    workers: [],
    employers: [],
    jobs: [],
    applications: [],
    reports: [],
    stats: {
      totalWorkers: 0,
      totalEmployers: 0,
      totalJobs: 0,
      activeJobs: 0,
      totalApplications: 0,
      openReports: 0,
      blockedAccounts: 0,
    },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const overview = await fetchAdminOverview();
      setData(overview);
    } catch (err) {
      toast.error(err.message || 'Could not load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleBlock = async (userId, currentBlocked, label) => {
    const next = !currentBlocked;
    try {
      await toggleUserBlock(userId, next);
      toast.success(`${label} has been ${next ? 'blocked' : 'unblocked'}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Permanently delete job listing "${job.title}"?`)) return;
    try {
      await adminDeleteJob(job.id);
      toast.success('Job listing deleted.');
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleResolveReport = async (reportId, status) => {
    try {
      await resolveReport(reportId, status);
      toast.success(`Report marked as ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Platform Stats', icon: BarChart3 },
    { id: 'workers', label: 'Workers', icon: HardHat, badge: data.stats.totalWorkers },
    { id: 'employers', label: 'Employers', icon: Building2, badge: data.stats.totalEmployers },
    { id: 'jobs', label: 'All Jobs', icon: Briefcase, badge: data.stats.totalJobs },
    { id: 'applications', label: 'Applications', icon: FileText, badge: data.stats.totalApplications },
    { id: 'reports', label: 'Reports', icon: Flag, badge: data.stats.openReports },
  ];

  return (
    <DashboardLayout
      title="Admin Moderation Panel"
      subtitle="Monitor users, job listings, applications, and community safety reports"
      roleLabel="Administrator"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={
        <Button variant="outline" size="sm" onClick={loadData}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading platform overview..." />
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* STATS */}
          {activeTab === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[
                  { label: 'Registered Workers', value: data.stats.totalWorkers, tone: 'text-teal-700 bg-teal-50' },
                  { label: 'Registered Employers', value: data.stats.totalEmployers, tone: 'text-navy-800 bg-navy-50' },
                  { label: 'Total Jobs Posted', value: data.stats.totalJobs, tone: 'text-indigo-700 bg-indigo-50' },
                  { label: 'Active Job Listings', value: data.stats.activeJobs, tone: 'text-emerald-700 bg-emerald-50' },
                  { label: 'Total Applications', value: data.stats.totalApplications, tone: 'text-sky-700 bg-sky-50' },
                  { label: 'Open Safety Reports', value: data.stats.openReports, tone: 'text-rose-700 bg-rose-50' },
                  { label: 'Blocked Accounts', value: data.stats.blockedAccounts, tone: 'text-amber-700 bg-amber-50' },
                ].map((s) => (
                  <div key={s.label} className="kc-card p-5">
                    <span className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${s.tone}`}>
                      {s.label}
                    </span>
                    <p className="mt-3 font-display text-3xl font-extrabold text-navy-900">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="kc-card p-6">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Recent Flagged Reports
                </h2>
                {data.reports.filter((r) => r.status === 'open').length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    All clear! No open reports waiting for review.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.reports
                      .filter((r) => r.status === 'open')
                      .slice(0, 5)
                      .map((r) => (
                        <div
                          key={r.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 p-4"
                        >
                          <div>
                            <p className="font-bold text-navy-900">{r.jobTitle}</p>
                            <p className="text-xs text-rose-800">{r.reason}</p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => setActiveTab('reports')}>
                            Review
                          </Button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* WORKERS TABLE */}
          {activeTab === 'workers' && (
            <div className="kc-card overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Worker</th>
                    <th className="px-5 py-3.5">Category & Skills</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Wage</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.workers.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-navy-900">{w.fullName}</p>
                        <p className="text-xs text-slate-500">{w.phone}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-teal-700">{w.preferredCategory}</p>
                        <p className="text-xs text-slate-500">{(w.skills || []).slice(0, 3).join(', ')}</p>
                      </td>
                      <td className="px-5 py-3.5">{w.location}</td>
                      <td className="px-5 py-3.5 font-semibold">₹{w.expectedWage || 0}/day</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={w.isBlocked ? 'blocked' : 'active'} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant={w.isBlocked ? 'outline' : 'danger-outline'}
                          size="sm"
                          onClick={() => handleToggleBlock(w.id, w.isBlocked, w.fullName)}
                        >
                          {w.isBlocked ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {data.workers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                        No registered workers yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* EMPLOYERS TABLE */}
          {activeTab === 'employers' && (
            <div className="kc-card overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Employer / Company</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.employers.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-navy-900">{emp.companyName}</p>
                        <p className="text-xs text-slate-500">{emp.contactPerson}</p>
                      </td>
                      <td className="px-5 py-3.5">{emp.employerType}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs">{emp.phone}</p>
                        <p className="text-xs text-slate-500">{emp.email}</p>
                      </td>
                      <td className="px-5 py-3.5">{emp.location}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={emp.isBlocked ? 'blocked' : 'active'} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant={emp.isBlocked ? 'outline' : 'danger-outline'}
                          size="sm"
                          onClick={() => handleToggleBlock(emp.id, emp.isBlocked, emp.companyName)}
                        >
                          {emp.isBlocked ? 'Unblock' : 'Block'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {data.employers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                        No registered employers yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* JOBS LIST */}
          {activeTab === 'jobs' && (
            <div className="space-y-3">
              {data.jobs.map((job) => (
                <div
                  key={job.id}
                  className="kc-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={job.status} />
                      <span className="text-xs font-semibold text-teal-700">{job.category}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-navy-900">
                      {job.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {job.employerName} · {job.location} · {formatWageRange(job.wageMin, job.wageMax)}
                    </p>
                  </div>
                  <Button variant="danger-outline" size="sm" onClick={() => handleDeleteJob(job)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Listing
                  </Button>
                </div>
              ))}
              {data.jobs.length === 0 && (
                <p className="py-10 text-center text-sm text-slate-500">No job postings in Firestore yet.</p>
              )}
            </div>
          )}

          {/* APPLICATIONS MONITOR */}
          {activeTab === 'applications' && (
            <div className="kc-card overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Worker</th>
                    <th className="px-5 py-3.5">Job Title</th>
                    <th className="px-5 py-3.5">Employer</th>
                    <th className="px-5 py-3.5">Applied</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.applications.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3.5 font-semibold text-navy-900">{a.workerName}</td>
                      <td className="px-5 py-3.5">{a.jobTitle}</td>
                      <td className="px-5 py-3.5">{a.employerName}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(a.appliedAtMs)}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))}
                  {data.applications.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                        No applications submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* REPORTS QUEUE */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              {data.reports.length === 0 ? (
                <div className="kc-card p-10 text-center text-sm text-slate-500">
                  No reported job listings. Community looks safe!
                </div>
              ) : (
                data.reports.map((report) => (
                  <div key={report.id} className="kc-card p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={report.status} />
                          <span className="text-xs text-slate-500">
                            {formatDate(report.createdAtMs)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-navy-900">
                          {report.jobTitle || 'Job Listing'}
                        </h3>
                        <p className="text-xs text-slate-600">
                          Reported by <span className="font-semibold">{report.reporterName}</span> ·
                          Employer: {report.employerName}
                        </p>
                      </div>

                      {report.status === 'open' && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResolveReport(report.id, 'dismissed')}
                          >
                            Dismiss
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => handleResolveReport(report.id, 'resolved')}
                          >
                            Mark Resolved
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={async () => {
                              await adminDeleteJob(report.jobId);
                              await handleResolveReport(report.id, 'resolved');
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Job
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-3 text-sm text-rose-900">
                      <p className="font-semibold">Reason: {report.reason}</p>
                      {report.details && <p className="mt-1 text-xs">{report.details}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

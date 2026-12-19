import { getSuggestedSkillsForWorker, rankJobsForWorker } from '../utils/matchingEngine';

/**
 * AI-Assisted Job Recommendations Client
 * --------------------------------------
 * When VITE_AI_RECOMMEND_ENABLED === 'true', sends anonymized worker skills/preferences
 * and candidate jobs to the secure Vercel serverless function (/api/recommend) which holds
 * any AI API key strictly server-side.
 *
 * When not configured or unavailable, transparently falls back to the deterministic,
 * weighted rule-based smart matching engine. No API keys ever live in frontend code!
 */
export async function getRecommendedJobsWithAI(worker, jobs = [], maxItems = 5) {
  const ranked = rankJobsForWorker(worker, jobs).slice(0, maxItems);
  const fallbackSkills = getSuggestedSkillsForWorker(worker, jobs);

  const fallbackResult = {
    source: 'rule-based',
    sourceLabel: 'Smart Rule-Based Matching Engine',
    summary:
      ranked.length > 0
        ? `Analyzed ${jobs.filter((j) => j.status === 'active').length} active listings across skills, location, wage, experience, and category.`
        : 'Add more skills and your preferred town to unlock stronger job matches.',
    recommendations: ranked.map(({ job, match }) => ({
      job,
      match,
      aiReason: match.explanation,
    })),
    suggestedSkills: fallbackSkills,
  };

  const aiEnabled = import.meta.env.VITE_AI_RECOMMEND_ENABLED === 'true';
  if (!aiEnabled || ranked.length === 0) {
    return fallbackResult;
  }

  try {
    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        worker: {
          skills: worker.skills || [],
          preferredCategory: worker.preferredCategory || '',
          experienceYears: Number(worker.experienceYears) || 0,
          location: worker.location || '',
          expectedWage: Number(worker.expectedWage) || 0,
        },
        candidates: ranked.map(({ job, match }) => ({
          id: job.id,
          title: job.title,
          category: job.category,
          location: job.location,
          wageMin: job.wageMin,
          wageMax: job.wageMax,
          requiredSkills: job.requiredSkills || [],
          requiredExperience: job.requiredExperience || 0,
          matchPercentage: match.percentage,
          baseReason: match.explanation,
        })),
      }),
    });

    if (!response.ok) return fallbackResult;
    const data = await response.json();
    if (!data || !Array.isArray(data.reasons)) return fallbackResult;

    const reasonMap = {};
    data.reasons.forEach((item) => {
      if (item?.jobId && item?.reason) {
        reasonMap[item.jobId] = item.reason;
      }
    });

    return {
      source: data.source || 'ai',
      sourceLabel: data.source === 'ai' ? 'AI-Assisted Matching (Server API)' : 'Smart Rule-Based Matching Engine',
      summary: data.summary || fallbackResult.summary,
      recommendations: ranked.map(({ job, match }) => ({
        job,
        match,
        aiReason: reasonMap[job.id] || match.explanation,
      })),
      suggestedSkills:
        Array.isArray(data.suggestedSkills) && data.suggestedSkills.length > 0
          ? data.suggestedSkills
          : fallbackSkills,
    };
  } catch {
    return fallbackResult;
  }
}

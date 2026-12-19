import { LOCATION_CLUSTERS, RELATED_SKILLS_MAP, UPSKILL_SUGGESTIONS } from '../constants/categories';

/**
 * Transparent Weighted Smart Skill Matching Engine
 * ----------------------------------------------
 * Weights sum strictly to 100%:
 *  1. Matching Skills         : 35%
 *  2. Location Compatibility  : 25%
 *  3. Expected Daily Wage     : 15%
 *  4. Work Experience         : 15%
 *  5. Job Category Preference : 10%
 *
 * Returns a deterministic score (0–100), full factor breakdown, matched skills,
 * missing skills, and a clear human-readable explanation. Never uses randomness.
 */

export const MATCH_WEIGHTS = {
  skills: 35,
  location: 25,
  wage: 15,
  experience: 15,
  category: 10,
};

function norm(str = '') {
  return String(str).trim().toLowerCase();
}

function tokenizeSkill(skill = '') {
  return norm(skill)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function skillsAreRelated(workerSkill, jobSkill) {
  const ws = norm(workerSkill);
  const js = norm(jobSkill);
  if (!ws || !js) return 0;
  if (ws === js) return 1.0;
  if (ws.includes(js) || js.includes(ws)) return 0.9;

  // Check shared meaningful tokens
  const wTokens = tokenizeSkill(ws);
  const jTokens = tokenizeSkill(js);
  if (wTokens.length > 0 && jTokens.length > 0) {
    const overlap = wTokens.filter((t) => jTokens.includes(t));
    if (overlap.length > 0) return 0.75;
  }

  // Check curated domain relatedness map
  for (const [key, related] of Object.entries(RELATED_SKILLS_MAP)) {
    const group = [key, ...related];
    const wIn = group.some((g) => ws.includes(g) || g.includes(ws));
    const jIn = group.some((g) => js.includes(g) || g.includes(js));
    if (wIn && jIn) return 0.6;
  }

  return 0;
}

export function scoreSkills(workerSkills = [], jobSkills = [], jobCategory = '') {
  const cleanWorker = workerSkills.map((s) => String(s).trim()).filter(Boolean);
  const cleanJob = jobSkills.map((s) => String(s).trim()).filter(Boolean);

  if (cleanWorker.length === 0) {
    return { score: 0, matched: [], missing: cleanJob };
  }

  const targets = cleanJob.length > 0 ? cleanJob : jobCategory ? [jobCategory] : [];
  if (targets.length === 0) {
    return { score: Math.round(MATCH_WEIGHTS.skills * 0.5), matched: [], missing: [] };
  }

  let total = 0;
  const matched = [];
  const missing = [];

  for (const target of targets) {
    let best = 0;
    for (const wSkill of cleanWorker) {
      const sim = skillsAreRelated(wSkill, target);
      if (sim > best) best = sim;
    }
    total += best;
    if (best >= 0.6) {
      matched.push(target);
    } else {
      missing.push(target);
    }
  }

  const ratio = Math.min(1, total / targets.length);
  return {
    score: Math.round(ratio * MATCH_WEIGHTS.skills),
    matched,
    missing,
  };
}

export function scoreLocation(workerLocation = '', workerVillage = '', jobLocation = '', jobArea = '') {
  const wLoc = norm(workerLocation);
  const wVil = norm(workerVillage);
  const jLoc = norm(jobLocation);
  const jArea = norm(jobArea);

  if (!wLoc || !jLoc) {
    return { score: Math.round(MATCH_WEIGHTS.location * 0.4), label: 'Location not specified' };
  }

  // Exact town & area match
  if (wLoc === jLoc && wVil && jArea && (wVil === jArea || wVil.includes(jArea) || jArea.includes(wVil))) {
    return { score: MATCH_WEIGHTS.location, label: 'Same area' };
  }

  // Same city/town
  if (wLoc === jLoc || wLoc.includes(jLoc) || jLoc.includes(wLoc)) {
    return { score: MATCH_WEIGHTS.location, label: 'Same city/town' };
  }

  // Nearby town cluster check
  const wNeighbors = LOCATION_CLUSTERS[wLoc] || [];
  const jNeighbors = LOCATION_CLUSTERS[jLoc] || [];
  if (
    wNeighbors.some((n) => jLoc.includes(n) || n.includes(jLoc) || (jArea && jArea.includes(n))) ||
    jNeighbors.some((n) => wLoc.includes(n) || n.includes(wLoc) || (wVil && wVil.includes(n)))
  ) {
    return { score: Math.round(MATCH_WEIGHTS.location * 0.78), label: 'Nearby location' };
  }

  return { score: Math.round(MATCH_WEIGHTS.location * 0.2), label: 'Different town' };
}

export function scoreWage(expectedWage = 0, jobWageMin = 0, jobWageMax = 0) {
  const expected = Number(expectedWage) || 0;
  const min = Number(jobWageMin) || 0;
  const max = Number(jobWageMax) || min;

  if (expected <= 0 || max <= 0) {
    return { score: Math.round(MATCH_WEIGHTS.wage * 0.5), label: 'Wage negotiable' };
  }

  if (max >= expected) {
    // Great wage compatibility
    return { score: MATCH_WEIGHTS.wage, label: 'Meets expected wage' };
  }

  const gapRatio = (expected - max) / expected;
  if (gapRatio <= 0.1) {
    return { score: Math.round(MATCH_WEIGHTS.wage * 0.8), label: 'Close to expected wage' };
  }
  if (gapRatio <= 0.25) {
    return { score: Math.round(MATCH_WEIGHTS.wage * 0.55), label: 'Slightly below expected' };
  }
  if (gapRatio <= 0.4) {
    return { score: Math.round(MATCH_WEIGHTS.wage * 0.3), label: 'Below expected wage' };
  }
  return { score: 0, label: 'Much lower than expected' };
}

export function scoreExperience(workerExp = 0, requiredExp = 0) {
  const w = Number(workerExp) || 0;
  const r = Number(requiredExp) || 0;

  if (r <= 0 || w >= r) {
    return { score: MATCH_WEIGHTS.experience, label: r <= 0 ? 'Open to all levels' : 'Meets experience' };
  }

  const diff = r - w;
  if (diff <= 1) {
    return { score: Math.round(MATCH_WEIGHTS.experience * 0.75), label: '1 yr short' };
  }
  if (diff <= 2) {
    return { score: Math.round(MATCH_WEIGHTS.experience * 0.45), label: 'Below required exp' };
  }
  return { score: Math.round(MATCH_WEIGHTS.experience * 0.2), label: 'More exp preferred' };
}

export function scoreCategory(preferredCategory = '', workerSkills = [], jobCategory = '') {
  const pref = norm(preferredCategory);
  const jCat = norm(jobCategory);
  if (!jCat) return { score: Math.round(MATCH_WEIGHTS.category * 0.5), matched: false };

  if (pref && pref === jCat) {
    return { score: MATCH_WEIGHTS.category, matched: true };
  }

  // Bonus partial credit if any worker skill relates to the job category
  const related = workerSkills.some((s) => skillsAreRelated(s, jobCategory) >= 0.6);
  if (related) {
    return { score: Math.round(MATCH_WEIGHTS.category * 0.7), matched: true };
  }

  return { score: 0, matched: false };
}

export function calculateJobMatch(worker, job) {
  if (!worker || !job) return null;

  const skillResult = scoreSkills(worker.skills || [], job.requiredSkills || [], job.category || '');
  const locResult = scoreLocation(worker.location || '', worker.village || '', job.location || '', job.area || '');
  const wageResult = scoreWage(worker.expectedWage, job.wageMin, job.wageMax);
  const expResult = scoreExperience(worker.experienceYears, job.requiredExperience);
  const catResult = scoreCategory(worker.preferredCategory, worker.skills || [], job.category);

  const totalScore = Math.min(
    100,
    Math.max(0, skillResult.score + locResult.score + wageResult.score + expResult.score + catResult.score)
  );

  // Build transparent, friendly explanation string
  const reasons = [];
  if (skillResult.matched.length > 0) {
    reasons.push(`your ${skillResult.matched.slice(0, 2).join(' and ')} skills`);
  }
  if (expResult.score >= 11) {
    reasons.push('your experience');
  }
  if (locResult.score >= 18) {
    reasons.push(locResult.label === 'Nearby location' ? `nearby ${job.location} location` : `${job.location} location`);
  }
  if (wageResult.score >= 12) {
    reasons.push('compatible daily wage');
  }

  let explanation = '';
  if (reasons.length > 0) {
    const formatted =
      reasons.length === 1
        ? reasons[0]
        : `${reasons.slice(0, -1).join(', ')} and ${reasons[reasons.length - 1]}`;
    explanation = `This job is recommended because ${formatted} match the employer’s requirements.`;
  } else {
    explanation = `This ${job.category || 'local'} opportunity in ${job.location || 'your region'} could expand your work options.`;
  }

  return {
    percentage: totalScore,
    breakdown: {
      skills: { score: skillResult.score, max: MATCH_WEIGHTS.skills, matched: skillResult.matched, missing: skillResult.missing },
      location: { score: locResult.score, max: MATCH_WEIGHTS.location, label: locResult.label },
      wage: { score: wageResult.score, max: MATCH_WEIGHTS.wage, label: wageResult.label },
      experience: { score: expResult.score, max: MATCH_WEIGHTS.experience, label: expResult.label },
      category: { score: catResult.score, max: MATCH_WEIGHTS.category, matched: catResult.matched },
    },
    explanation,
  };
}

export function getSuggestedSkillsForWorker(worker, jobs = []) {
  const existing = new Set((worker?.skills || []).map((s) => norm(s)));
  const suggestions = new Set();

  // From curated category upskilling list
  const prefCat = worker?.preferredCategory || 'Other';
  const curated = UPSKILL_SUGGESTIONS[prefCat] || UPSKILL_SUGGESTIONS.Other;
  for (const s of curated) {
    if (!existing.has(norm(s))) suggestions.add(s);
  }

  // From high-demand skills appearing in matching jobs
  const freq = {};
  for (const job of jobs) {
    const match = calculateJobMatch(worker, job);
    if (match && match.percentage >= 50) {
      for (const reqSkill of match.breakdown.skills.missing) {
        const key = reqSkill.trim();
        if (key && !existing.has(norm(key))) {
          freq[key] = (freq[key] || 0) + 1;
        }
      }
    }
  }

  Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .forEach(([skill]) => suggestions.add(skill));

  return Array.from(suggestions).slice(0, 5);
}

export function rankJobsForWorker(worker, jobs = []) {
  return jobs
    .filter((job) => job.status === 'active')
    .map((job) => ({
      job,
      match: calculateJobMatch(worker, job),
    }))
    .sort((a, b) => (b.match?.percentage || 0) - (a.match?.percentage || 0));
}

export function calculateProfileCompletion(worker) {
  if (!worker) return { percentage: 0, missing: ['Complete registration'] };
  const checks = [
    { key: 'fullName', label: 'Full name', ok: Boolean(worker.fullName?.trim()) },
    { key: 'phone', label: 'Mobile number', ok: Boolean(worker.phone?.trim()) },
    { key: 'photoURL', label: 'Profile photo', ok: Boolean(worker.photoURL?.trim()) },
    { key: 'location', label: 'Location & village', ok: Boolean(worker.location?.trim()) },
    { key: 'skills', label: 'Skills list', ok: Array.isArray(worker.skills) && worker.skills.length > 0 },
    { key: 'experienceYears', label: 'Work experience', ok: worker.experienceYears !== '' && worker.experienceYears !== undefined && worker.experienceYears !== null },
    { key: 'expectedWage', label: 'Expected daily wage', ok: Number(worker.expectedWage) > 0 },
    { key: 'preferredCategory', label: 'Preferred category', ok: Boolean(worker.preferredCategory?.trim()) },
    { key: 'bio', label: 'Short bio', ok: Boolean(worker.bio?.trim() && worker.bio.trim().length >= 15) },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    percentage: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

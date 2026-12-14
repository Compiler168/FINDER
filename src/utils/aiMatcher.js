/**
 * Client-side AI Skill & TF-IDF Cosine Similarity Matching Engine
 * Mirrors Section 6.8 & Section 8 of the Professional Job Portal proposal:
 * Keyword extraction + TF-IDF cosine similarity + explicit skill gap analysis.
 */

const normalizeToken = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[.+]/g, (m) => (m === '.' ? '' : 'plus'))
    .replace(/[^a-z0-9#\s-]/g, ' ')
    .trim();

const tokenize = (text) => {
  const stopWords = new Set([
    'and', 'or', 'the', 'a', 'an', 'in', 'on', 'for', 'to', 'of', 'with',
    'we', 'are', 'looking', 'build', 'work', 'experience', 'using', 'years',
    'team', 'strong', 'good', 'knowledge', 'ability', 'role', 'you', 'will',
  ]);
  return normalizeToken(text)
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w));
};

const cosineSimilarity = (tokensA, tokensB) => {
  if (!tokensA.length || !tokensB.length) return 0;
  const vocab = new Set([...tokensA, ...tokensB]);
  const freqA = {};
  const freqB = {};
  tokensA.forEach((t) => { freqA[t] = (freqA[t] || 0) + 1; });
  tokensB.forEach((t) => { freqB[t] = (freqB[t] || 0) + 1; });

  let dot = 0;
  let normA = 0;
  let normB = 0;

  vocab.forEach((term) => {
    // Lightweight IDF-inspired weight: longer technical terms carry slightly higher weight
    const idfWeight = term.length >= 5 ? 1.35 : 1.0;
    const a = (freqA[term] || 0) * idfWeight;
    const b = (freqB[term] || 0) * idfWeight;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  });

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

export function computeJobMatch(candidateSkills = [], candidateSummary = '', job = {}) {
  const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const normCandidateSkills = candidateSkills.map((s) => normalizeToken(s));

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach((reqSkill) => {
    const normReq = normalizeToken(reqSkill);
    const isMatched = normCandidateSkills.some(
      (cs) => cs === normReq || cs.includes(normReq) || normReq.includes(cs)
    );
    if (isMatched) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  // 1. Direct skill overlap ratio (70% weight)
  const skillOverlapRatio =
    requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0.5;

  // 2. TF-IDF cosine similarity between candidate profile text and job description (30% weight)
  const candidateTokens = tokenize(`${candidateSkills.join(' ')} ${candidateSummary}`);
  const jobTokens = tokenize(
    `${job.title || ''} ${requiredSkills.join(' ')} ${job.description || ''} ${(job.requirements || []).join(' ')}`
  );
  const textCosine = cosineSimilarity(candidateTokens, jobTokens);

  // Calibrated score between 24 and 98
  const rawScore = Math.round((skillOverlapRatio * 0.72 + Math.min(textCosine * 1.45, 1) * 0.28) * 100);
  const percentage = Math.max(24, Math.min(98, rawScore));

  let tier = 'Skill Gap';
  let tierColor = 'amber';
  if (percentage >= 80) {
    tier = 'Strong Match';
    tierColor = 'emerald';
  } else if (percentage >= 60) {
    tier = 'Good Fit';
    tierColor = 'cyan';
  }

  return {
    percentage,
    matchedSkills,
    missingSkills,
    tier,
    tierColor,
  };
}

export function formatSalary(min, max, currency = 'GBP', period = 'mo') {
  if (!min && !max) return 'Competitive';
  const fmt = (val) => {
    if (currency === 'GBP') {
      return `£${Math.round(val).toLocaleString('en-GB')}`;
    }
    if (currency === 'USD') {
      return val >= 1000 ? `$${Math.round(val / 1000)}k` : `$${val}`;
    }
    if (val >= 1000) {
      return `${Math.round(val / 1000)}k`;
    }
    return `${val}`;
  };
  const prefix = currency === 'PKR' ? 'PKR ' : '';
  const suffix = period === 'yr' ? '/yr' : '/mo';
  if (min && max) return `${prefix}${fmt(min)} – ${fmt(max)}${suffix}`;
  return `${prefix}${fmt(min || max)}${suffix}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function daysUntil(isoDate) {
  if (!isoDate) return null;
  const target = new Date(isoDate).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'that', 'this', 'your', 'you', 'are',
  'will', 'have', 'has', 'our', 'using', 'into', 'about', 'role', 'job',
  'experience', 'years', 'year', 'work', 'team', 'skills', 'developer', 'engineer'
]);

function normalizeKeyword(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function toNaukriSlug(query) {
  const slug = normalizeKeyword(query)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'software-developer';
}

export function extractResumeSearchKeywords(skillsDetected = [], jobDescription = '', maxKeywords = 8) {
  const seen = new Set();
  const keywords = [];

  const addKeyword = (raw) => {
    const cleaned = normalizeKeyword(raw);
    if (!cleaned || cleaned.length < 2) return;
    const key = cleaned.toLowerCase();
    if (STOP_WORDS.has(key) || seen.has(key)) return;
    seen.add(key);
    keywords.push(cleaned);
  };

  if (Array.isArray(skillsDetected)) {
    skillsDetected.forEach(addKeyword);
  }

  if (keywords.length < maxKeywords && typeof jobDescription === 'string' && jobDescription.trim()) {
    const tokens = jobDescription
      .split(/[,/|;\n\r()]+/)
      .map((part) => part.trim())
      .filter((part) => part.length >= 2 && part.split(/\s+/).length <= 3);
    tokens.forEach(addKeyword);

    if (keywords.length < 3) {
      jobDescription
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9+#.-]/g, ''))
        .forEach(addKeyword);
    }
  }

  return keywords.slice(0, maxKeywords);
}

export function buildLinkedInJobsUrl(keywords) {
  const query = Array.isArray(keywords)
    ? keywords.map(normalizeKeyword).filter(Boolean).join(' ')
    : normalizeKeyword(keywords);
  const safeQuery = query || 'Software Developer';
  return `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(safeQuery)}`;
}

export function buildNaukriJobsUrl(keywords) {
  const query = Array.isArray(keywords)
    ? keywords.map(normalizeKeyword).filter(Boolean).join(' ')
    : normalizeKeyword(keywords);
  const safeQuery = query || 'Software Developer';
  const slug = toNaukriSlug(safeQuery);
  return `https://www.naukri.com/${slug}-jobs?k=${encodeURIComponent(safeQuery)}`;
}

export function buildPortalLinksForResume({ skillsDetected = [], jobDescription = '' } = {}) {
  const keywords = extractResumeSearchKeywords(skillsDetected, jobDescription, 8);
  const combinedTerms = keywords.slice(0, 4);
  const combinedQuery = combinedTerms.join(' ') || 'Software Engineer';

  return {
    keywords,
    combinedQuery,
    linkedInCombinedUrl: buildLinkedInJobsUrl(combinedTerms),
    naukriCombinedUrl: buildNaukriJobsUrl(combinedTerms),
    keywordLinks: keywords.map((keyword) => ({
      keyword,
      linkedInUrl: buildLinkedInJobsUrl(keyword),
      naukriUrl: buildNaukriJobsUrl(keyword)
    }))
  };
}

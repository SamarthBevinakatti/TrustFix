function computeTrustScore(worker) {
  const ratingFactor = (worker.rating || 4) / 5;
  const completedFactor = Math.log10((worker.completedJobs || 0) + 1) / 2; // 0..~0.5
  const verifiedFactor = ((worker.verifiedJobs || 0) + 1) / (((worker.completedJobs||0)+1));
  const score = Math.round((ratingFactor * 0.6 + completedFactor * 0.2 + verifiedFactor * 0.2) * 100);
  return Math.min(100, Math.max(0, score));
}

module.exports = { computeTrustScore };

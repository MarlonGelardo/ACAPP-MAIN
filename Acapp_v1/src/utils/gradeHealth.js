export function getGradeHealth(percentage) {
  if (!Number.isFinite(percentage)) {
    return { key: 'unavailable', label: 'Not enough grades', color: '#64748b', background: '#f1f5f9' };
  }
  if (percentage < 70) {
    return { key: 'priority', label: 'Priority support', color: '#b91c1c', background: '#fef2f2' };
  }
  if (percentage < 75) {
    return { key: 'support', label: 'Needs support', color: '#b45309', background: '#fff7ed' };
  }
  return { key: 'on-track', label: 'On track', color: '#15803d', background: '#f0fdf4' };
}

export function getWeightedPercentage(records) {
  const earned = records.reduce((sum, record) => sum + Number(record.score || 0), 0);
  const possible = records.reduce((sum, record) => sum + Number(record.maxScore || 0), 0);
  return possible > 0 ? (earned / possible) * 100 : null;
}

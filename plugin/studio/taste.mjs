// Inputs are supplied for this invocation only. A ranking never selects a cut.
const validId = x => typeof x === 'string' && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(x)
function ids(values) {
  return Array.isArray(values) && values.every(validId) && new Set(values).size === values.length
}
function scoped(value) {
  return validId(value?.owner) && validId(value.project)
}
function overlaps(traits, tags) {
  return tags.some(tag => traits.includes(tag))
}

function decisions(profile, scope) {
  if (profile === undefined) return []
  if (profile?.schema !== 1 || !scoped(profile)) throw new TypeError('Expected a scoped schema 1 preference file.')
  if (profile.owner !== scope.owner || profile.project !== scope.project) return []
  if (!Array.isArray(profile.decisions)) throw new TypeError('Expected a list of decisions.')
  for (const vote of profile.decisions) {
    if (!ids(vote?.comparison) || vote.comparison.length < (vote.pick === null ? 1 : 2) ||
        !(vote.pick === null || vote.comparison.includes(vote.pick)) ||
        typeof vote.reason !== 'string' || !vote.reason.trim() ||
        !Number.isFinite(vote.confidence) || vote.confidence <= 0 || vote.confidence > 1 ||
        !ids(vote.prefer) || !ids(vote.avoid) || overlaps(vote.prefer, vote.avoid) ||
        !(vote.prefer.length || vote.avoid.length) || (vote.pick === null && vote.prefer.length)) {
      throw new TypeError('A decision needs a comparison, pick or null, reason, confidence and explicit traits. A rejection can only record traits to avoid.')
    }
  }
  return profile.decisions
}

export function rank(treatments, preferences, constraints) {
  if (!scoped(constraints)) throw new TypeError('Specify the current owner and project.')
  const {require:required = [], exclude = []} = constraints
  if (!ids(required) || !ids(exclude) || overlaps(required, exclude))
    throw new TypeError('Required and excluded traits must be distinct.')
  if (!Array.isArray(treatments) || !treatments.length || !ids(treatments.map(t => t?.id)))
    throw new TypeError('Expected treatments with distinct ids.')
  const votes = decisions(preferences, constraints)
  const ranking = [], excluded = []
  for (const {id, fit, traits} of treatments) {
    if (!ids(traits) || !Number.isFinite(fit) || fit < 0 || fit > 100)
      throw new TypeError('Each treatment needs distinct traits and a brief fit from 0 to 100.')
    if (!required.every(tag => traits.includes(tag)) || overlaps(traits, exclude)) {
      excluded.push(id)
      continue
    }
    // Count each decision once. Repeating related tags cannot amplify a vote.
    let preference = 0
    for (const vote of votes) {
      if (overlaps(traits, vote.avoid)) preference -= vote.confidence
      else if (overlaps(traits, vote.prefer)) preference += vote.confidence
    }
    ranking.push({id, fit, preference})
  }
  // Stable ties preserve the director's original order. Brief fit always wins.
  ranking.sort((a, b) => b.fit - a.fit || b.preference - a.preference)
  return {schema:1, ranking, excluded}
}

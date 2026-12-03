export function interpolate(value, context = {}) {
  if (typeof value !== 'string') return value;
  return value.replace(/\{([^}]+)\}/g, (_, key) => {
    const resolved = key.trim().split('.').reduce((result, part) => result?.[part], context);
    return resolved ?? '';
  });
}

export function normaliseTracks(definition = {}) {
  if (!Array.isArray(definition.tracks)) throw new TypeError('A choreography needs a tracks array.');
  return definition.tracks.map((track) => ({
    target: track.target,
    at: track.at ?? 0,
    actions: Array.isArray(track.actions) ? track.actions : [track]
  }));
}

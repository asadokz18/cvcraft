/** Immutable deep set: setPath(obj, 'a.b.0.c', value). `value` may be an updater function. */
export const setPath = (obj, path, value) => {
  const [head, ...rest] = Array.isArray(path) ? path : String(path).split('.');
  const copy = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  copy[head] = rest.length ? setPath(obj?.[head], rest, value) : (typeof value === 'function' ? value(obj?.[head]) : value);
  return copy;
};

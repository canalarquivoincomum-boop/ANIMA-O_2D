import math
def ss(a, b, t):
    if b == a: return 1.0 if t >= b else 0.0
    x = min(1.0, max(0.0, (t - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, u): return a + (b - a) * u
def vmix(A, B, u): return tuple(mix(a, b, u) for a, b in zip(A, B))
def seq(t, keys):
    """keys: [(t, value_tuple_or_float)], interpolação suave entre chaves."""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1:
            u = ss(t0, t1, t)
            return vmix(v0, v1, u) if isinstance(v0, tuple) else mix(v0, v1, u)
    return keys[-1][1]

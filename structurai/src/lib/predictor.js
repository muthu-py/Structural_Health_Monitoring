export function predict(buffer) {
    // buffer = last 20 readings for this node
    if (buffer.length < 5) return { label: 0, probs: [0.95, 0.04, 0.01], conf: 0.95 };

    const avg = (arr, key) => arr.reduce((s, r) => s + r[key], 0) / arr.length;
    const avgAe = avg(buffer, 'ae');
    const avgStrain = avg(buffer, 'strain_long');

    const strains = buffer.map(r => r.strain_long);
    const strainRange = Math.max(...strains) - Math.min(...strains);

    const absoluteTilts = buffer.map(r => Math.abs(r.tilt));
    const avgTilt = avg(absoluteTilts.map(t => t), (v) => v); // Simple average of absolute tilts
    // Wait, the prompt said: avg(buffer.map(r=>({...r, tilt: Math.abs(r.tilt)})), 'tilt')
    const avgTiltFixed = buffer.reduce((s, r) => s + Math.abs(r.tilt), 0) / buffer.length;

    let p0 = 0.85, p1 = 0.10, p2 = 0.05;

    const anomalous = avgAe > 0.4 || avgStrain > 700 || strainRange > 300 || avgTiltFixed > 0.25;
    const severe = avgAe > 0.8 || avgStrain > 1100 || strainRange > 600 || avgTiltFixed > 0.45;

    if (anomalous) {
        if (severe) { p0 = 0.04; p1 = 0.12; p2 = 0.84; }
        else { p0 = 0.10; p1 = 0.78; p2 = 0.12; }
    }

    // Add small noise and renormalize
    p0 = Math.max(0.01, p0 + (Math.random() - 0.5) * 0.05);
    p1 = Math.max(0.01, p1 + (Math.random() - 0.5) * 0.05);
    p2 = Math.max(0.01, p2 + (Math.random() - 0.5) * 0.05);

    const sum = p0 + p1 + p2;
    p0 /= sum; p1 /= sum; p2 /= sum;

    const label = p2 > p1 && p2 > p0 ? 2 : p1 > p0 ? 1 : 0;

    return {
        label,
        probs: [p0, p1, p2],
        conf: [p0, p1, p2][label]
    };
}

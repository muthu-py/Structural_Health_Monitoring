function noise(std) {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function generateSample(config, severity, t, phase) {
    let f, ampBoost;

    if (severity === 1) { // Small crack
        f = config.bridgeFreq * 0.88;
        ampBoost = 1.5;
    } else if (severity === 2) { // Severe crack
        f = config.bridgeFreq * 0.79;
        ampBoost = 2.3;
    } else { // Healthy
        f = config.bridgeFreq + noise(0.05);
        ampBoost = 1.0;
    }

    const A = (0.4 + config.traffic * 1.2) * ampBoost;
    const phi = phase;

    // Accelerations
    const acc_z = A * Math.sin(2 * Math.PI * f * t + phi) + A * 0.2 * Math.sin(4 * Math.PI * f * t + phi + 0.4) + noise(0.04);
    const acc_x = (0.05 + config.wind * 0.025 * ampBoost) * Math.sin(2 * Math.PI * f * 1.4 * t + phi + 1.2) + noise(0.015);
    const acc_y = (0.08 + config.traffic * 0.25 * ampBoost) * Math.sin(2 * Math.PI * f * 0.9 * t + phi + 0.6) + noise(0.02);

    // Strain
    const baseStrain = 50 + config.traffic * 200 + (config.temp - 22) * 1.2 + config.wind * 30;
    let strainMultiplier;
    if (severity === 0) strainMultiplier = 1.0;
    else if (severity === 1) strainMultiplier = 1.4 + Math.random() * 0.4;
    else strainMultiplier = 2.0 + Math.random() * 1.0;

    let strain_long = (baseStrain + baseStrain * 0.18 * Math.sin(2 * Math.PI * 0.8 * t)) * strainMultiplier + noise(baseStrain * 0.01);

    // Occasional spikes
    if (severity === 1 && Math.random() < 0.05) strain_long += 40 + Math.random() * 40;
    if (severity === 2 && Math.random() < 0.12) strain_long += 100 + Math.random() * 100;

    const strain_trans = strain_long * (0.18 + Math.random() * 0.1) + noise(5);

    // Other sensors
    const displacement = acc_z * 0.35 + noise(0.05);

    let tiltBase = strain_long * 0.0004 + noise(0.01);
    if (severity === 1) tiltBase += 0.08 + noise(0.02);
    else if (severity === 2) {
        tiltBase += 0.35 + noise(0.05);
        if (Math.random() < 0.3) tiltBase += 0.08 + Math.random() * 0.1;
    }
    const tilt = tiltBase;

    let ae_baseline;
    if (severity === 0) ae_baseline = 0.008;
    else if (severity === 1) ae_baseline = 0.025;
    else ae_baseline = 0.065;

    let ae = Math.abs(noise(ae_baseline));
    if (severity === 1 && strain_long > baseStrain * 1.6 && Math.random() < 0.08) ae += 0.2 + Math.random() * 0.3;
    if (severity === 2 && strain_long > baseStrain * 2.0 && Math.random() < 0.18) ae += 0.6 + Math.random() * 0.8;

    const pore_base = 5 + (45 - config.temp) * 0.3;
    let pore_mult;
    if (severity === 0) pore_mult = 1.0;
    else if (severity === 1) pore_mult = 1.1 + Math.random() * 0.2;
    else pore_mult = 1.4 + Math.random() * 0.6;

    let pore = pore_base * pore_mult + 0.5 * Math.sin(2 * Math.PI * t / 60) + noise(0.3);
    if (severity === 2 && Math.random() < 0.04) pore += 2 + Math.random() * 3;
    pore = Math.max(0, Math.min(45, pore));

    return {
        acc_x: Number(acc_x.toFixed(3)),
        acc_y: Number(acc_y.toFixed(3)),
        acc_z: Number(acc_z.toFixed(3)),
        strain_long: Number(strain_long.toFixed(1)),
        strain_trans: Number(strain_trans.toFixed(1)),
        displacement: Number(displacement.toFixed(3)),
        tilt: Number(tilt.toFixed(3)),
        ae: Number(ae.toFixed(4)),
        pore: Number(pore.toFixed(2)),
        timestamp: Date.now()
    };
}

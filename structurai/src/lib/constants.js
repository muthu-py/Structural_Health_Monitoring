export const BRIDGE_PHYSICAL_LENGTH = 2070; // 2.07 km in meters

export const NODE_CONFIGS = [
    { id: 'N1', label: 'Left Abutment', x: -11, bridgeFreq: 2.6, traffic: 0.35, temp: 28, wind: 0.3, range: [0, 259] },
    { id: 'N2', label: 'Left Quarter', x: -7.5, bridgeFreq: 2.9, traffic: 0.55, temp: 29, wind: 0.5, range: [259, 518] },
    { id: 'N3', label: 'Left Pylon Base', x: -5, bridgeFreq: 3.1, traffic: 0.60, temp: 30, wind: 0.6, range: [518, 776] },
    { id: 'N4', label: 'Left Mid-Span', x: -2.5, bridgeFreq: 3.3, traffic: 0.70, temp: 31, wind: 0.8, range: [776, 1035] },
    { id: 'N5', label: 'Center Mid-Span', x: 0, bridgeFreq: 3.5, traffic: 0.80, temp: 32, wind: 1.0, range: [1035, 1294] },
    { id: 'N6', label: 'Right Mid-Span', x: 2.5, bridgeFreq: 3.3, traffic: 0.70, temp: 31, wind: 0.8, range: [1294, 1553] },
    { id: 'N7', label: 'Right Pylon Base', x: 5, bridgeFreq: 3.1, traffic: 0.60, temp: 30, wind: 0.6, range: [1553, 1811] },
    { id: 'N8', label: 'Right Abutment', x: 11, bridgeFreq: 2.6, traffic: 0.35, temp: 28, wind: 0.3, range: [1811, 2070] },
];

export const CHART_CONFIGS = [
    { key: 'acc_z', label: 'VERT. ACCELERATION', unit: 'm/s²', color: '#3b82f6' },
    { key: 'strain_long', label: 'LONG. STRAIN', unit: 'με', color: '#22c55e' },
    { key: 'ae', label: 'ACOUSTIC EMISSION', unit: 'V', color: '#8b5cf6' },
    { key: 'tilt', label: 'TILT', unit: 'mrad', color: '#f59e0b' },
    { key: 'displacement', label: 'DISPLACEMENT', unit: 'mm', color: '#06b6d4' },
    { key: 'pore', label: 'PORE PRESSURE', unit: 'kPa', color: '#a1a1aa' },
];

export const STATUS_LABELS = ['HEALTHY', 'SMALL CRACK', 'SEVERE CRACK'];
export const STATUS_COLORS = ['#22c55e', '#f59e0b', '#ef4444'];
export const STATUS_DIM = ['#14532d', '#451a03', '#450a0a'];
export const STATUS_BORDER = ['#22c55e66', '#f59e0b66', '#ef444466'];

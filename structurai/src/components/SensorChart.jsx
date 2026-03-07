import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';

function SensorChart({ config, data }) {
    const latestValue = data.length > 0 ? data[data.length - 1][config.key] : 0;

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            padding: '8px',
            background: 'var(--bg-elevated)',
            borderRadius: '6px',
            border: '1px solid var(--bg-border)',
            height: '100%',
            overflow: 'hidden'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="uppercase-label" style={{ fontSize: '9px' }}>{config.label}</span>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--text-primary)' }}>
                    {latestValue} {config.unit}
                </span>
            </div>

            <div style={{ flex: 1, minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div style={{
                                            background: 'var(--bg-elevated)',
                                            border: '1px solid var(--bg-border)',
                                            padding: '4px 8px',
                                            fontSize: '10px'
                                        }}>
                                            <span className="mono">{payload[0].value} {config.unit}</span>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <YAxis hide domain={['auto', 'auto']} />
                        <Line
                            type="monotone"
                            dataKey={config.key}
                            stroke={config.color}
                            strokeWidth={1.5}
                            dot={false}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default SensorChart;

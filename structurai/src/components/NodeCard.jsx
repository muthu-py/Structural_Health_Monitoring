import React from 'react';
import clsx from 'clsx';
import { STATUS_COLORS, STATUS_DIM, STATUS_BORDER, STATUS_LABELS } from '../lib/constants';

function NodeCard({ node, selected, onClick }) {
    const { prediction } = node;
    const statusColor = STATUS_COLORS[prediction.label];
    const statusDim = STATUS_DIM[prediction.label];
    const statusBorder = STATUS_BORDER[prediction.label];

    // Progress bar fill (P(severe) or P(small crack) if severe is low)
    const riskFill = (prediction.probs[2] * 100).toFixed(0);

    return (
        <div
            onClick={onClick}
            className={clsx(
                'node-card',
                selected && 'selected',
                prediction.label === 2 && 'animate-pulse-critical'
            )}
            style={{
                flex: 1,
                height: '72px',
                padding: '10px 12px',
                borderRadius: '6px',
                border: selected ? '1px solid var(--accent)' : '1px solid var(--bg-border)',
                backgroundColor: selected ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.2s ease'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="mono" style={{ fontSize: '16px', color: 'var(--text-primary)', fontWeight: 500 }}>{node.id}</span>
                <div style={{
                    fontSize: '9px',
                    fontWeight: 600,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: statusDim,
                    border: `1px solid ${statusBorder}`,
                    color: statusColor
                }}>
                    {STATUS_LABELS[prediction.label].split(' ')[0]}
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="uppercase-label" style={{ fontSize: '9px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{node.label}</span>
                <span className="mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{node.range[0]}m - {node.range[1]}m</span>
            </div>

            {/* Risk Progress Bar */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '2px',
                background: 'var(--bg-border-muted)'
            }}>
                <div style={{
                    width: `${riskFill}%`,
                    height: '100%',
                    background: 'var(--critical)',
                    transition: 'width 0.3s ease'
                }} />
            </div>
        </div>
    );
}

export default NodeCard;

import React, { useState, useEffect } from 'react';
import { STATUS_COLORS, STATUS_LABELS } from '../lib/constants';

function NodeDetail({ node }) {
    const { prediction, latest } = node;
    const [lastLatest, setLastLatest] = useState(latest);
    const [updatingFields, setUpdatingFields] = useState({});

    useEffect(() => {
        if (latest && lastLatest) {
            const updates = {};
            Object.keys(latest).forEach(key => {
                if (latest[key] !== lastLatest[key]) {
                    updates[key] = true;
                }
            });
            if (Object.keys(updates).length > 0) {
                setUpdatingFields(updates);
                setLastLatest(latest);
                const timer = setTimeout(() => setUpdatingFields({}), 300);
                return () => clearTimeout(timer);
            }
        } else if (latest) {
            setLastLatest(latest);
        }
    }, [latest]);

    const renderReading = (label, key, unit) => (
        <div key={key} style={{ display: 'flex', flexDirection: 'column', padding: '12px', border: '1px solid var(--bg-border-muted)', borderRadius: '4px' }}>
            <span className="uppercase-label" style={{ fontSize: '10px', marginBottom: '4px' }}>{label}</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span className={`mono ${updatingFields[key] ? 'value-update-flash' : ''}`} style={{ fontSize: '16px', fontWeight: 500 }}>
                    {latest ? latest[key] : '--'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{unit}</span>
            </div>
        </div>
    );

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 500, letterSpacing: '-0.02em' }}>{node.id} {node.label}</h2>
                    <span className="uppercase-label">Local Surveillance: {node.range[0]}m — {node.range[1]}m (Span: {node.range[1] - node.range[0]}m)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        fontSize: '11px',
                        fontWeight: 500,
                        padding: '4px 10px',
                        borderRadius: '5px',
                        backgroundColor: 'var(--bg-elevated)',
                        border: `1px solid ${STATUS_COLORS[prediction.label]}44`,
                        color: STATUS_COLORS[prediction.label]
                    }}>
                        {STATUS_LABELS[prediction.label]}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <span className="uppercase-label">Confidence</span>
                        <span className="mono" style={{ fontSize: '14px' }}>{(prediction.conf * 100).toFixed(1)}%</span>
                    </div>
                </div>
            </div>

            {/* Confidence Bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', background: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--bg-border)' }}>
                {STATUS_LABELS.map((label, idx) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="uppercase-label" style={{ width: '100px', fontSize: '10px' }}>{label}</span>
                        <div style={{ flex: 1, height: '3px', background: 'var(--bg-border)', position: 'relative' }}>
                            <div style={{
                                width: `${(prediction.probs[idx] * 100)}%`,
                                height: '100%',
                                background: STATUS_COLORS[idx],
                                transition: 'width 0.4s ease'
                            }} />
                        </div>
                        <span className="mono" style={{ width: '45px', fontSize: '11px', textAlign: 'right' }}>
                            {(prediction.probs[idx] * 100).toFixed(1)}%
                        </span>
                    </div>
                ))}
            </div>

            {/* Sensor Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {renderReading('Acc X', 'acc_x', 'm/s²')}
                {renderReading('Acc Y', 'acc_y', 'm/s²')}
                {renderReading('Acc Z', 'acc_z', 'm/s²')}
                {renderReading('Strain (L)', 'strain_long', 'με')}
                {renderReading('Strain (T)', 'strain_trans', 'με')}
                {renderReading('Displacement', 'displacement', 'mm')}
                {renderReading('Tilt', 'tilt', 'mrad')}
                {renderReading('Ae (RMS)', 'ae', 'V')}
                {renderReading('Pore Pressure', 'pore', 'kPa')}
            </div>
        </div>
    );
}

export default NodeDetail;

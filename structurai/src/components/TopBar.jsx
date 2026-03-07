import React, { useState, useEffect } from 'react';

function TopBar({ running, setRunning, onInjectFault, activeNodes }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        let interval;
        if (running) {
            interval = setInterval(() => setElapsed(e => e + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [running]);

    const formatTime = (s) => {
        const hrs = Math.floor(s / 3600).toString().padStart(2, '0');
        const mins = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
        const secs = (s % 60).toString().padStart(2, '0');
        return `${hrs}:${mins}:${secs}`;
    };

    return (
        <div style={{
            height: '52px',
            borderBottom: '1px solid var(--bg-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            background: 'var(--bg-base)',
            zIndex: 10
        }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>STRUCTURAI</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Digital Twin Infrastructure Monitor</span>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
                <button
                    onClick={() => setRunning(!running)}
                    style={{ width: '80px' }}
                >
                    {running ? 'PAUSE' : 'START'}
                </button>
                <button onClick={() => window.location.reload()}>RESET</button>
                <button
                    onClick={onInjectFault}
                    style={{ borderColor: 'var(--critical)', color: 'var(--critical)' }}
                >
                    INJECT FAULT — N5 MID-SPAN
                </button>
            </div>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span className="uppercase-label">Runtime</span>
                    <span className="mono" style={{ fontSize: '13px' }}>{formatTime(elapsed)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span className="uppercase-label">Nodes</span>
                    <span className="mono" style={{ fontSize: '13px' }}>{activeNodes} Online</span>
                </div>
            </div>
        </div>
    );
}

export default TopBar;

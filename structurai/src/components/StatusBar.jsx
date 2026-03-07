import React, { useState, useEffect } from 'react';

function StatusBar({ nodes }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setElapsed(e => e + 1), 1000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (s) => {
        const hrs = Math.floor(s / 3600).toString().padStart(2, '0');
        const mins = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
        const secs = (s % 60).toString().padStart(2, '0');
        return `${hrs}:${mins}:${secs}`;
    };

    const avgHealth = (nodes.reduce((acc, node) => {
        if (node.prediction.label === 0) return acc + 100;
        if (node.prediction.label === 1) return acc + 60;
        return acc + 10;
    }, 0) / nodes.length).toFixed(1);

    return (
        <div style={{
            height: '36px',
            borderTop: '1px solid var(--bg-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            background: 'var(--bg-base)',
            color: 'var(--text-muted)',
            fontSize: '11px',
            fontFamily: 'JetBrains Mono, monospace'
        }}>
            <div style={{ display: 'flex', gap: '16px' }}>
                <span>Runtime: {formatTime(elapsed)}</span>
                <span>|</span>
                <span>Nodes Active: {nodes.length}/{nodes.length}</span>
                <span>|</span>
                <span>Alerts (24h): {Math.floor(elapsed / 10)}</span>
                <span>|</span>
                <span>Bridge Health: {avgHealth}%</span>
                <span>|</span>
                <span>Sample Rate: 10 Hz</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>CNN+LSTM Inference: LIVE</span>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--healthy)' }}></div>
            </div>
        </div>
    );
}

export default StatusBar;

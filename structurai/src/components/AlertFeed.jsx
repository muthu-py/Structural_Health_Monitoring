import React, { useRef, useEffect } from 'react';

function AlertFeed({ alerts }) {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    }, [alerts]);

    const getBorderColor = (severity) => {
        if (severity === 'healthy') return 'var(--healthy)';
        if (severity === 'warning') return 'var(--warning)';
        if (severity === 'critical') return 'var(--critical)';
        return 'var(--bg-border)';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)', background: 'var(--bg-surface)' }}>
                <span className="uppercase-label">Alert Log</span>
            </div>

            <div
                ref={scrollRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                }}
            >
                {alerts.map((alert) => (
                    <div
                        key={alert.id}
                        className="fade-in-entry"
                        style={{
                            padding: '10px 12px',
                            borderLeft: `2px solid ${getBorderColor(alert.severity)}`,
                            background: 'var(--bg-surface)',
                            borderRadius: '0 4px 4px 0'
                        }}
                    >
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                            <span className="mono" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                [{alert.timestamp}]
                            </span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                            {alert.message}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AlertFeed;

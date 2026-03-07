import { useState, useEffect, useRef, useCallback } from 'react';
import { NODE_CONFIGS } from '../lib/constants';
import { generateSample } from '../lib/sensorGenerator';
import { predict } from '../lib/predictor';

export function useSensorStream(running, globalSeverityOverrides = {}) {
    const [nodes, setNodes] = useState(() =>
        NODE_CONFIGS.map(config => ({
            ...config,
            severity: 0,
            buffer: [],
            chartData: [],
            latest: null,
            prediction: { label: 0, probs: [0.95, 0.04, 0.01], conf: 0.95 },
            prevPredLabel: 0,
            t: 0,
            phase: Math.random() * Math.PI * 2
        }))
    );

    const [alerts, setAlerts] = useState([
        {
            id: Date.now(),
            timestamp: '00:00:00',
            message: 'System initialized — 8 nodes online, all healthy',
            severity: 'healthy'
        }
    ]);

    const intervalRef = useRef(null);
    const startTimeRef = useRef(Date.now());

    const injectFault = useCallback((nodeId) => {
        setNodes(prev => prev.map(n => {
            if (n.id === nodeId) {
                return { ...n, severity: 2 };
            }
            return n;
        }));

        const timestamp = getElapsedTimestamp(startTimeRef.current);
        const newAlert = {
            id: Date.now(),
            timestamp,
            message: `FAULT INJECTED — ${nodeId}: Simulating severe crack event`,
            severity: 'critical'
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 20));

        // Revert after 30 seconds
        setTimeout(() => {
            setNodes(prev => prev.map(n => {
                if (n.id === nodeId) {
                    return { ...n, severity: 0 };
                }
                return n;
            }));
        }, 30000);
    }, []);

    const setNodeSeverity = useCallback((nodeId, severity) => {
        setNodes(prev => prev.map(n =>
            n.id === nodeId ? { ...n, severity } : n
        ));
    }, []);

    useEffect(() => {
        if (!running) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return;
        }

        intervalRef.current = setInterval(() => {
            setNodes(prevNodes => prevNodes.map(node => {
                const severity = globalSeverityOverrides[node.id] !== undefined
                    ? globalSeverityOverrides[node.id]
                    : node.severity;

                const sample = generateSample(node, severity, node.t, node.phase);

                const newBuffer = [...node.buffer, sample].slice(-20);
                const newChartData = [...node.chartData, sample].slice(-80);

                const prediction = predict(newBuffer);

                // Handle Alerts
                if (prediction.label !== node.prevPredLabel) {
                    const timestamp = getElapsedTimestamp(startTimeRef.current);
                    const statusLabels = ['Healthy', 'Small Crack', 'Severe Crack'];
                    const severities = ['healthy', 'warning', 'critical'];

                    const message = `${node.id} ${node.label} [${node.range[0]}m - ${node.range[1]}m] STATE CHANGE: ${statusLabels[node.prevPredLabel]} → ${statusLabels[prediction.label]} (confidence: ${(prediction.conf * 100).toFixed(1)}%)`;

                    setAlerts(prev => [
                        {
                            id: Date.now(),
                            timestamp,
                            message,
                            severity: severities[prediction.label]
                        },
                        ...prev
                    ].slice(0, 20));
                }

                return {
                    ...node,
                    severity,
                    latest: sample,
                    buffer: newBuffer,
                    chartData: newChartData,
                    prediction,
                    prevPredLabel: prediction.label,
                    t: node.t + 0.1
                };
            }));
        }, 100);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [running, globalSeverityOverrides]);

    return { nodes, setNodes, setNodeSeverity, alerts, injectFault };
}

function getElapsedTimestamp(startTime) {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const hrs = Math.floor(elapsed / 3600).toString().padStart(2, '0');
    const mins = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0');
    const secs = (elapsed % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
}

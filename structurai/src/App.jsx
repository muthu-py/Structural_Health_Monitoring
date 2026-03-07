import React, { useState, useEffect } from 'react';
import { useSensorStream } from './hooks/useSensorStream';
import TopBar from './components/TopBar';
import StatusBar from './components/StatusBar';
import NodeCard from './components/NodeCard';
import NodeDetail from './components/NodeDetail';
import AlertFeed from './components/AlertFeed';
import SensorChart from './components/SensorChart';
import BridgeTwin from './components/BridgeTwin';
import { CHART_CONFIGS } from './lib/constants';

function App() {
  const [running, setRunning] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState('N5');
  const { nodes, alerts, injectFault } = useSensorStream(running);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[4];
  const startTime = 0; // Simplified for now

  return (
    <div className="app">
      <TopBar
        running={running}
        setRunning={setRunning}
        onInjectFault={() => injectFault('N5')}
        activeNodes={nodes.length}
      />

      <div className="main-content">
        <div className="bridge-panel">
          <BridgeTwin nodeStates={nodes.map(n => n.prediction.label)} />
        </div>

        <div className="right-side-panel">
          <div style={{ display: 'flex', height: '88px', padding: '8px', gap: '8px', borderBottom: '1px solid var(--bg-border)' }}>
            {nodes.map(node => (
              <NodeCard
                key={node.id}
                node={node}
                selected={selectedNodeId === node.id}
                onClick={() => setSelectedNodeId(node.id)}
              />
            ))}
          </div>

          <div style={{ display: 'flex', flex: 1, overflow: 'hidden', borderBottom: '1px solid var(--bg-border)' }}>
            <div style={{ width: '60%', borderRight: '1px solid var(--bg-border)', overflowY: 'auto' }}>
              <NodeDetail node={selectedNode} />
            </div>
            <div style={{ width: '40%', overflow: 'hidden' }}>
              <AlertFeed alerts={alerts} />
            </div>
          </div>

          <div style={{ height: '260px', padding: '12px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', background: 'var(--bg-surface)' }}>
            {CHART_CONFIGS.map(config => (
              <SensorChart
                key={config.key}
                config={config}
                data={selectedNode.chartData}
              />
            ))}
          </div>
        </div>
      </div>

      <StatusBar nodes={nodes} />
    </div>
  );
}

export default App;

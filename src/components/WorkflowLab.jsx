import React, { useState, useEffect } from 'react';
import { GitBranch, Play, RotateCcw, Activity, ShieldAlert, Cpu, Info, Check } from 'lucide-react';

const WORKFLOWS = {
  react: {
    title: "Single Agent (ReAct Loop)",
    description: "A single agent executing a sequential reasoning-action loop. Ideal for ambiguous task exploration but prone to wandering.",
    nodes: [
      { id: "input", name: "User Input", x: 100, y: 150 },
      { id: "agent", name: "ReAct Agent", x: 300, y: 150 },
      { id: "tool", name: "External Tools", x: 300, y: 280 },
      { id: "output", name: "Final Answer", x: 500, y: 150 }
    ],
    connections: [
      { from: "input", to: "agent" },
      { from: "agent", to: "tool", label: "Call Tool" },
      { from: "tool", to: "agent", label: "Observation" },
      { from: "agent", to: "output" }
    ],
    steps: [
      { node: "input", log: "User requests: 'Search stock price of AMZN.'" },
      { node: "agent", log: "Agent decides: 'I need to check stock price. Calling getStockPrice(ticker=\"AMZN\").'" },
      { node: "tool", log: "Executing tool call: getStockPrice(\"AMZN\") -> $175.20 (+0.8%)" },
      { node: "agent", log: "Agent reasons: 'I have the price $175.20. Preparing final response.'" },
      { node: "output", log: "Output: 'AMZN is currently trading at $175.20 (+0.8%).'" }
    ]
  },
  router: {
    title: "Router Architecture",
    description: "A specialized routing agent inspects the incoming query and delegates the task to one specialized child agent. Highly efficient for multi-purpose assistants.",
    nodes: [
      { id: "input", name: "User Input", x: 80, y: 150 },
      { id: "router", name: "Router Agent", x: 240, y: 150 },
      { id: "coder", name: "Coding Agent", x: 420, y: 80 },
      { id: "writer", name: "Writer Agent", x: 420, y: 220 },
      { id: "output", name: "Selected Output", x: 580, y: 150 }
    ],
    connections: [
      { from: "input", to: "router" },
      { from: "router", to: "coder", label: "If programming request" },
      { from: "router", to: "writer", label: "If general copy text" },
      { from: "coder", to: "output" },
      { from: "writer", to: "output" }
    ],
    steps: [
      { node: "input", log: "User requests: 'Write a quicksort function in JS.'" },
      { node: "router", log: "Router inspects task: 'Programming related. Routing to Coding Agent.'" },
      { node: "coder", log: "Coding Agent spins up: Generating clean javascript implementation with comments." },
      { node: "output", log: "Final output delivered from Coding Agent." }
    ]
  },
  orchestrator: {
    title: "Orchestrator-Workers",
    description: "The Orchestrator Agent breaks down a complex problem, delegates subtasks to multiple worker agents in parallel, and merges their outputs into a final result.",
    nodes: [
      { id: "input", name: "Complex Task", x: 80, y: 150 },
      { id: "orch", name: "Orchestrator", x: 230, y: 150 },
      { id: "w1", name: "Worker 1 (Design)", x: 380, y: 70 },
      { id: "w2", name: "Worker 2 (Code)", x: 380, y: 230 },
      { id: "combiner", name: "Synthesizer", x: 520, y: 150 },
      { id: "output", name: "Merged Answer", x: 650, y: 150 }
    ],
    connections: [
      { from: "input", to: "orch" },
      { from: "orch", to: "w1", label: "Delegate Copy" },
      { from: "orch", to: "w2", label: "Delegate Form Code" },
      { from: "w1", to: "combiner" },
      { from: "w2", to: "combiner" },
      { from: "combiner", to: "output" }
    ],
    steps: [
      { node: "input", log: "User request: 'Build a landing page signup form with marketing copy.'" },
      { node: "orch", log: "Orchestrator breaks task down: 1. Design/Copywriter worker, 2. HTML/CSS coder worker." },
      { node: "w1", log: "Worker 1: Writing persuasive headers and button call-to-actions." },
      { node: "w2", log: "Worker 2: Creating a form tag with input fields and validations." },
      { node: "combiner", log: "Orchestrator combines results: Merging marketing copy into HTML form container." },
      { node: "output", log: "Delivering complete integrated code package to client." }
    ]
  },
  evaluator: {
    title: "Evaluator-Optimizer Loop",
    description: "One generator agent outputs a draft, and an evaluator agent critiques it against constraints. The generator refines its output in a loop until the score passes.",
    nodes: [
      { id: "input", name: "Task Prompt", x: 80, y: 150 },
      { id: "generator", name: "Generator", x: 260, y: 150 },
      { id: "evaluator", name: "Evaluator (Critic)", x: 440, y: 150 },
      { id: "output", name: "Approved Output", x: 620, y: 150 }
    ],
    connections: [
      { from: "input", to: "generator" },
      { from: "generator", to: "evaluator", label: "Review Draft" },
      { from: "evaluator", to: "generator", label: "Critique / Reject" },
      { from: "evaluator", to: "output", label: "Pass (>85%)" }
    ],
    steps: [
      { node: "input", log: "User request: 'Write a python script that fetches news articles safely.'" },
      { node: "generator", log: "[Draft 1] Generator writes basic fetch script using requests." },
      { node: "evaluator", log: "[Review 1] Evaluator checks: 'Score: 65/100. Critiques: Missing exception handling and timeout limits.'" },
      { node: "generator", log: "[Draft 2] Generator updates script adding try/except blocks and timeout=10." },
      { node: "evaluator", log: "[Review 2] Evaluator checks: 'Score: 92/100. Critiques: None. Safe and complete.'" },
      { node: "output", log: "Delivering approved, optimized code block." }
    ]
  }
};

export default function WorkflowLab() {
  const [activeWorkflowKey, setActiveWorkflowKey] = useState("react");
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const wf = WORKFLOWS[activeWorkflowKey];

  useEffect(() => {
    let timer;
    if (isPlaying) {
      if (currentStepIdx < wf.steps.length - 1) {
        timer = setTimeout(() => {
          setCurrentStepIdx(prev => prev + 1);
        }, 2000);
      } else {
        setIsPlaying(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, wf]);

  const handlePlaySimulation = () => {
    if (currentStepIdx === wf.steps.length - 1) {
      setCurrentStepIdx(0);
    } else if (currentStepIdx === -1) {
      setCurrentStepIdx(0);
    }
    setIsPlaying(true);
  };

  const handleResetSimulation = () => {
    setCurrentStepIdx(-1);
    setIsPlaying(false);
  };

  const activeNodeId = currentStepIdx >= 0 ? wf.steps[currentStepIdx].node : null;

  return (
    <div>
      <div className="header-section">
        <h2>Agentic Systems & Workflows</h2>
        <p>Instead of relying on a single raw LLM call, modern AI applications organize multiple LLMs into structural "workflows". Dividing duties across specialized routers, orchestrators, and feedback loops yields highly reliable and structured results.</p>
      </div>

      <div className="theory-box">
        <h4><GitBranch style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> Architectures at a Glance</h4>
        <p>
          <strong>Router:</strong> Directs traffic to targeted modules. <br />
          <strong>Orchestrator-Workers:</strong> Parallels subproblems, perfect for software dev. <br />
          <strong>Evaluator-Optimizer:</strong> Double checks output, creating a self-correction feedback loop.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {Object.entries(WORKFLOWS).map(([key, item]) => (
          <button
            key={key}
            className={`btn ${activeWorkflowKey === key ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '13px' }}
            onClick={() => {
              setActiveWorkflowKey(key);
              handleResetSimulation();
            }}
          >
            {item.title}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid-cols-2">
        {/* Dynamic Workflow Graph Visualizer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>
            <Activity style={{ color: 'var(--primary)' }} /> Visual Flow Diagram
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            {wf.description}
          </p>

          {/* SVG Canvas */}
          <div style={{ 
            background: '#07080c', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            flexGrow: 1, 
            minHeight: '340px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <svg viewBox="0 0 740 380" style={{ width: '100%', height: '100%', display: 'block' }}>
              <defs>
                {/* Arrow Marker */}
                <marker id="arrow" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.25)" />
                </marker>
                <marker id="arrow-active" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
                </marker>
              </defs>

              {/* Connections (Lines) */}
              {wf.connections.map((c, idx) => {
                const fromNode = wf.nodes.find(n => n.id === c.from);
                const toNode = wf.nodes.find(n => n.id === c.to);
                
                // Determine connection highlight
                const isConnectionActive = 
                  activeNodeId === c.from || 
                  (activeWorkflowKey === 'evaluator' && c.from === 'evaluator' && c.to === 'generator' && activeNodeId === 'generator' && currentStepIdx > 2);

                return (
                  <g key={`conn-${idx}`}>
                    <line 
                      x1={fromNode.x} 
                      y1={fromNode.y} 
                      x2={toNode.x} 
                      y2={toNode.y} 
                      stroke={isConnectionActive ? '#06b6d4' : 'rgba(255,255,255,0.08)'} 
                      strokeWidth={isConnectionActive ? 2.5 : 1.5}
                      markerEnd={`url(#${isConnectionActive ? 'arrow-active' : 'arrow'})`}
                      strokeDasharray={isConnectionActive ? 'none' : 'none'}
                      style={{ transition: 'stroke 0.3s ease, stroke-width 0.3s ease' }}
                    />
                    
                    {/* Optional Label */}
                    {c.label && (
                      <text 
                        x={(fromNode.x + toNode.x) / 2} 
                        y={(fromNode.y + toNode.y) / 2 - 8} 
                        textAnchor="middle" 
                        fill={isConnectionActive ? '#c084fc' : 'var(--text-muted)'} 
                        fontSize="9" 
                        fontFamily="var(--font-heading)"
                        fontWeight="600"
                      >
                        {c.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {wf.nodes.map(node => {
                const isActive = node.id === activeNodeId;
                
                return (
                  <g key={node.id}>
                    {/* Node box shadow glow */}
                    {isActive && (
                      <rect 
                        x={node.x - 70} 
                        y={node.y - 25} 
                        width="140" 
                        height="50" 
                        rx="8" 
                        fill="none" 
                        stroke="#06b6d4" 
                        strokeWidth="1"
                        strokeOpacity="0.4"
                      >
                        <animate attributeName="stroke-opacity" values="0.4;0;0.4" dur="1.5s" repeatCount="indefinite" />
                      </rect>
                    )}
                    
                    {/* Core node card */}
                    <rect 
                      x={node.x - 65} 
                      y={node.y - 20} 
                      width="130" 
                      height="40" 
                      rx="6" 
                      fill={isActive ? 'var(--primary-glow)' : 'var(--bg-input)'} 
                      stroke={isActive ? 'var(--primary)' : 'var(--border-color)'}
                      strokeWidth={isActive ? '2' : '1'}
                      style={{ transition: 'all 0.3s ease' }}
                    />

                    {/* Node Text */}
                    <text 
                      x={node.x} 
                      y={node.y + 4} 
                      textAnchor="middle" 
                      fill={isActive ? 'white' : 'var(--text-secondary)'} 
                      fontSize="12" 
                      fontWeight={isActive ? 'bold' : '500'}
                      fontFamily="var(--font-sans)"
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Action Logger / Simulation details */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Cpu style={{ color: 'var(--accent-cyan)' }} /> Execution Trace Console
          </h3>

          <div className="terminal" style={{ flexGrow: 1, minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
            <div className="terminal-header">
              <div className="terminal-dot dot-red" />
              <div className="terminal-dot dot-yellow" />
              <div className="terminal-dot dot-green" />
              <span style={{ color: 'var(--text-secondary)', marginLeft: '6px', fontSize: '11px', fontFamily: 'var(--font-sans)' }}>agent_run_monitor.log</span>
            </div>

            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>[SYSTEM]</span> Workflow engine instantiated: <strong>{wf.title}</strong>
              </div>

              {currentStepIdx >= 0 ? (
                wf.steps.slice(0, currentStepIdx + 1).map((step, idx) => {
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div 
                      key={idx} 
                      style={{ 
                        paddingLeft: '10px', 
                        borderLeft: isCurrent ? '2px solid var(--accent-cyan)' : '2px solid rgba(255,255,255,0.05)',
                        color: isCurrent ? 'white' : 'var(--text-secondary)',
                        fontWeight: isCurrent ? 'bold' : 'normal'
                      }}
                    >
                      <span style={{ color: isCurrent ? '#06b6d4' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        [{wf.nodes.find(n => n.id === step.node)?.name.toUpperCase()}]
                      </span>{' '}
                      {step.log}
                    </div>
                  );
                })
              ) : (
                <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  Awaiting simulation playback trigger.
                </div>
              )}

              {isPlaying && currentStepIdx < wf.steps.length - 1 && (
                <div style={{ color: 'var(--accent-orange)', animation: 'pulse 1.5s infinite', paddingLeft: '10px' }}>
                  ⏳ Activating next node sequence...
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button 
              className="btn btn-primary" 
              onClick={handlePlaySimulation} 
              disabled={isPlaying}
              style={{ flex: 1 }}
            >
              <Play size={16} /> Run Simulation
            </button>
            <button className="btn btn-secondary" onClick={handleResetSimulation}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

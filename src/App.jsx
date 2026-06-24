import React, { useState } from 'react';
import { Cpu, Compass, Layers, Brain, Database, GitBranch } from 'lucide-react';

import TokenizerLab from './components/TokenizerLab';
import EmbeddingsLab from './components/EmbeddingsLab';
import ToolCallingLab from './components/ToolCallingLab';
import ReasoningLab from './components/ReasoningLab';
import MemoryLab from './components/MemoryLab';
import WorkflowLab from './components/WorkflowLab';

import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('tokens');

  const tabs = [
    { id: 'tokens', label: 'Tokens & BPE', icon: Cpu, component: TokenizerLab },
    { id: 'embeddings', label: 'Embeddings & Search', icon: Compass, component: EmbeddingsLab },
    { id: 'tools', label: 'Tool Calling', icon: Layers, component: ToolCallingLab },
    { id: 'reasoning', label: 'Reasoning (ReAct)', icon: Brain, component: ReasoningLab },
    { id: 'memory', label: 'Short-term Memory', icon: Database, component: MemoryLab },
    { id: 'workflows', label: 'Agent Workflows', icon: GitBranch, component: WorkflowLab }
  ];

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || TokenizerLab;

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">
            <Brain size={22} style={{ color: 'white' }} />
          </div>
          <div className="logo-text">
            <h1>LLM Internals</h1>
            <span>Agent Playground</span>
          </div>
        </div>

        <nav className="nav-links">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p>Inside an LLM v1.0.0</p>
          <p style={{ fontSize: '10px', marginTop: '4px' }}>DeepMind Partner Build</p>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <ActiveComponent />
      </main>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Brain, Play, Pause, ChevronRight, RotateCcw, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

const REASONING_PRESETS = [
  {
    question: "Find the founder of SpaceY, then get the stock price of SpaceY's competitor (Tesla, TSLA).",
    hops: [
      {
        type: "thought",
        text: "I need to find the founder of SpaceY. I should search the web for 'founder of SpaceY'."
      },
      {
        type: "action",
        text: "searchWeb(query: \"founder of SpaceY\")"
      },
      {
        type: "observation",
        text: "Search result: 'SpaceY was founded by tech entrepreneur Elon Musk in 2002.'"
      },
      {
        type: "thought",
        text: "The founder of SpaceY is Elon Musk. His competitor in the electric automotive industry is Tesla (ticker: TSLA). I need to get the stock price of TSLA."
      },
      {
        type: "action",
        text: "getStockPrice(ticker: \"TSLA\")"
      },
      {
        type: "observation",
        text: "API result: TSLA is currently trading at $245.50 (Market Open)."
      },
      {
        type: "thought",
        text: "I have gathered all required facts. 1. The founder of SpaceY is Elon Musk. 2. His competitor Tesla (TSLA) is trading at $245.50. I will now synthesize the final response."
      },
      {
        type: "answer",
        text: "SpaceY was founded by Elon Musk. His electric vehicle competitor, Tesla (TSLA), is currently trading at $245.50."
      }
    ]
  },
  {
    question: "Who won the 2024 best actor Oscar? What is their current age?",
    hops: [
      {
        type: "thought",
        text: "First, I must find out who won the Academy Award for Best Actor in 2024. I will search the web."
      },
      {
        type: "action",
        text: "searchWeb(query: \"2024 best actor Oscar winner\")"
      },
      {
        type: "observation",
        text: "Search result: 'Cillian Murphy won the 2024 Best Actor Oscar for his lead performance in Oppenheimer.'"
      },
      {
        type: "thought",
        text: "The winner is Cillian Murphy. Now I need to find his current age. I will search the web for his birth date."
      },
      {
        type: "action",
        text: "searchWeb(query: \"Cillian Murphy birth date age\")"
      },
      {
        type: "observation",
        text: "Search result: 'Cillian Murphy was born on May 25, 1976. (Current age: 50)'"
      },
      {
        type: "thought",
        text: "I have the winner (Cillian Murphy) and his current age (50). I can now provide the final answer."
      },
      {
        type: "answer",
        text: "Cillian Murphy won the 2024 Best Actor Oscar for Oppenheimer, and his current age is 50."
      }
    ]
  },
  {
    question: "What is the capital of France? Multiply its population by 2.",
    hops: [
      {
        type: "thought",
        text: "I need to find the capital of France and its population first. I will search the web."
      },
      {
        type: "action",
        text: "searchWeb(query: \"France capital population\")"
      },
      {
        type: "observation",
        text: "Search result: 'The capital of France is Paris. Its urban population is estimated at roughly 11,000,000.'"
      },
      {
        type: "thought",
        text: "The capital is Paris with a population of 11,000,000. Now I need to multiply this population by 2. I will run a math tool."
      },
      {
        type: "action",
        text: "calculate(expression: \"11000000 * 2\")"
      },
      {
        type: "observation",
        text: "Math engine result: 22000000"
      },
      {
        type: "thought",
        text: "I have found the capital (Paris) and doubled the population (22,000,000). I can write the final answer."
      },
      {
        type: "answer",
        text: "The capital of France is Paris. Multiplying its population (11 million) by 2 gives a total of 22,000,000 (22 million)."
      }
    ]
  }
];

export default function ReasoningLab() {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [currentHopIndex, setCurrentHopIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const preset = REASONING_PRESETS[selectedPreset];

  useEffect(() => {
    let timer;
    if (isPlaying) {
      if (currentHopIndex < preset.hops.length - 1) {
        timer = setTimeout(() => {
          setCurrentHopIndex(prev => prev + 1);
        }, 1800);
      } else {
        setIsPlaying(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentHopIndex, preset]);

  const handleStep = () => {
    if (currentHopIndex < preset.hops.length - 1) {
      setCurrentHopIndex(prev => prev + 1);
    }
  };

  const handlePlay = () => {
    if (currentHopIndex === preset.hops.length - 1) {
      // Re-start from scratch
      setCurrentHopIndex(0);
    } else if (currentHopIndex === -1) {
      setCurrentHopIndex(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setCurrentHopIndex(-1);
    setIsPlaying(false);
  };

  const getBadgeStyle = (type) => {
    switch (type) {
      case 'thought': return 'badge-orange';
      case 'action': return 'badge-cyan';
      case 'observation': return 'badge-purple';
      case 'answer': return 'badge-green';
      default: return 'badge-secondary';
    }
  };

  return (
    <div>
      <div className="header-section">
        <h2>Multi-Hop Reasoning (ReAct & CoT)</h2>
        <p>Complex tasks cannot be solved in a single step. LLMs employ reasoning frameworks like **ReAct** (Reason + Act). The model thinks about the task, decides to perform a tool action, observes the result, and loops until it gathers enough clues to generate a final answer.</p>
      </div>

      <div className="theory-box">
        <h4><Brain style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> Chain-of-Thought (CoT) Prompting</h4>
        <p>By forcing the LLM to output its "thoughts" step-by-step, the model leverages its autoregressive structure to decompose hard reasoning queries. This mitigates logical errors and allows the agent to evaluate its own search path dynamically.</p>
      </div>

      {/* Selector */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Select a Reasoning Task</label>
        <select 
          className="input-field" 
          value={selectedPreset}
          onChange={(e) => {
            setSelectedPreset(Number(e.target.value));
            handleReset();
          }}
          style={{ maxWidth: '650px' }}
        >
          {REASONING_PRESETS.map((p, idx) => (
            <option key={idx} value={idx}>{p.question}</option>
          ))}
        </select>
      </div>

      {/* Display Grid */}
      <div className="grid-cols-2">
        {/* Step Tracer */}
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Brain style={{ color: 'var(--primary)' }} /> Reasoning Steps Tracker
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
            
            {/* Question Card */}
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '14px', marginBottom: '8px' }}>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>User Query</div>
              <div style={{ fontWeight: '600', fontSize: '14px' }}>"{preset.question}"</div>
            </div>

            {/* Display active hop cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
              {preset.hops.map((hop, index) => {
                const isActive = index === currentHopIndex;
                const isPassed = index < currentHopIndex;
                if (!isActive && !isPassed) return null;

                return (
                  <div 
                    key={index} 
                    style={{ 
                      background: isActive ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
                      border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      opacity: isActive ? 1 : 0.6,
                      transform: isActive ? 'scale(1.01)' : 'scale(1)',
                      transition: 'all 0.3s ease',
                      borderLeft: isActive ? '4px solid var(--primary)' : `1px solid var(--border-color)`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span className={`badge ${getBadgeStyle(hop.type)}`} style={{ fontSize: '10px' }}>
                        {hop.type}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Step {index + 1}</span>
                    </div>
                    <div style={{ 
                      fontSize: '13.5px', 
                      fontFamily: hop.type === 'action' || hop.type === 'observation' ? 'var(--font-mono)' : 'var(--font-sans)',
                      color: hop.type === 'answer' ? 'white' : 'var(--text-primary)',
                      fontWeight: hop.type === 'answer' ? 'bold' : 'normal',
                      lineHeight: '1.4'
                    }}>
                      {hop.text}
                    </div>
                  </div>
                );
              })}

              {currentHopIndex === -1 && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '40px', 
                  color: 'var(--text-muted)', 
                  border: '1px dashed var(--border-color)',
                  borderRadius: '8px'
                }}>
                  <AlertCircle size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                  Click <strong>Run Pipeline</strong> or <strong>Step Forward</strong> to watch the LLM reason.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Console / Log view */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Brain style={{ color: 'var(--accent-cyan)' }} /> ReAct Engine Output Logs
          </h3>

          <div className="terminal" style={{ flexGrow: 1, minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
            <div className="terminal-header">
              <div className="terminal-dot dot-red" />
              <div className="terminal-dot dot-yellow" />
              <div className="terminal-dot dot-green" />
              <span style={{ color: 'var(--text-secondary)', marginLeft: '6px', fontSize: '11px', fontFamily: 'var(--font-sans)' }}>react-agent-loop.py</span>
            </div>

            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>[INFO]</span> Initializing agent loop: ReAct Framework active.
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>[INFO]</span> Context size: 4096 tokens max. Loading tools...
              </div>

              {currentHopIndex >= 0 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                  <span style={{ color: 'var(--accent-cyan)' }}>[QUERY]</span> {preset.question}
                </div>
              )}

              {preset.hops.slice(0, currentHopIndex + 1).map((hop, idx) => (
                <div key={idx} style={{ paddingLeft: '8px', borderLeft: '2px solid rgba(255,255,255,0.05)' }}>
                  {hop.type === 'thought' && (
                    <div style={{ color: 'var(--accent-orange)' }}>
                      <strong>THOUGHT:</strong> {hop.text}
                    </div>
                  )}
                  {hop.type === 'action' && (
                    <div style={{ color: '#06b6d4' }}>
                      <strong>CALLING TOOL:</strong> {hop.text}
                    </div>
                  )}
                  {hop.type === 'observation' && (
                    <div style={{ color: 'var(--primary-accent)' }}>
                      <strong>OBSERVATION:</strong> {hop.text}
                    </div>
                  )}
                  {hop.type === 'answer' && (
                    <div style={{ color: 'var(--accent-green)', fontWeight: 'bold', marginTop: '6px' }}>
                      <strong>✓ FINAL ANSWER SYNTHESIZED:</strong>
                      <div style={{ color: 'white', background: 'rgba(16,185,129,0.06)', padding: '8px', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '4px', marginTop: '4px', fontFamily: 'var(--font-sans)' }}>
                        {hop.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isPlaying && currentHopIndex < preset.hops.length - 1 && (
                <div style={{ color: 'var(--accent-orange)', animation: 'pulse-glow 1.5s infinite', paddingLeft: '8px' }}>
                  ⚡ Model reasoning... computing next step...
                </div>
              )}
            </div>
          </div>

          {/* Bottom Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            {isPlaying ? (
              <button className="btn btn-secondary" onClick={handlePause} style={{ flex: 1 }}>
                <Pause size={16} /> Pause Loop
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                onClick={handlePlay}
                disabled={currentHopIndex === preset.hops.length - 1 && isPlaying}
                style={{ flex: 1 }}
              >
                <Play size={16} /> {currentHopIndex === preset.hops.length - 1 ? "Restart Loop" : "Run Pipeline"}
              </button>
            )}

            <button 
              className="btn btn-secondary" 
              onClick={handleStep}
              disabled={isPlaying || currentHopIndex === preset.hops.length - 1}
            >
              <ChevronRight size={16} /> Step Forward
            </button>

            <button className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>

      <div style={{ 
        marginTop: '20px', 
        fontSize: '12px', 
        color: 'var(--text-muted)', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '6px'
      }}>
        <HelpCircle size={14} />
        A "hop" is a cycle where the model pauses generation, waits for the code database observation response, and feeds the outputs back into its own context window.
      </div>
    </div>
  );
}

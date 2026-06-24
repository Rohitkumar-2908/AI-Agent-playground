import React, { useState, useEffect } from 'react';
import { Settings, Play, RefreshCw, Layers, Database, Code, Info } from 'lucide-react';

const MOCK_TOOLS = [
  {
    name: "getWeather",
    description: "Get the current weather and temperature for a given city.",
    parameters: {
      type: "object",
      properties: {
        city: { type: "string", description: "The city name, e.g. London, Tokyo" }
      },
      required: ["city"]
    }
  },
  {
    name: "getStockPrice",
    description: "Retrieve the current stock price and percentage change for a ticker symbol.",
    parameters: {
      type: "object",
      properties: {
        ticker: { type: "string", description: "The stock ticker symbol, e.g. AAPL, TSLA" }
      },
      required: ["ticker"]
    }
  },
  {
    name: "searchWeb",
    description: "Search the web for up-to-date information on general queries.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "The search query to look up" }
      },
      required: ["query"]
    }
  }
];

const PRESETS = [
  {
    label: "Parallel Tool Call (Weather + Stocks)",
    query: "Check the weather in Paris, New York, and get the stock price of AAPL and MSFT",
    toolsUsed: ["getWeather", "getStockPrice"],
    calls: [
      { tool: "getWeather", args: { city: "Paris" }, result: { temp: "22°C", condition: "Sunny", humidity: "45%" } },
      { tool: "getWeather", args: { city: "New York" }, result: { temp: "18°C", condition: "Rainy", humidity: "82%" } },
      { tool: "getStockPrice", args: { ticker: "AAPL" }, result: { price: "$182.40", change: "+1.2%" } },
      { tool: "getStockPrice", args: { ticker: "MSFT" }, result: { price: "$415.60", change: "-0.4%" } }
    ],
    finalAnswer: "Currently in Paris it's 22°C and Sunny. In New York, it is raining with a temperature of 18°C. For stocks, Apple (AAPL) is trading up at $182.40 (+1.2%), while Microsoft (MSFT) is trading slightly down at $415.60 (-0.4%)."
  },
  {
    label: "Single Tool Call (Web Search)",
    query: "Who won the 2026 soccer championship?",
    toolsUsed: ["searchWeb"],
    calls: [
      { tool: "searchWeb", args: { query: "2026 soccer championship winner" }, result: { snippet: "In the dramatic 2026 finals, Argentina defeated France 3-2 to claim the championship title." } }
    ],
    finalAnswer: "According to web search results, Argentina won the 2026 soccer championship by defeating France 3-2 in the finals."
  },
  {
    label: "No Tool Call (Direct LLM Response)",
    query: "Explain what a neural network is in one simple sentence.",
    toolsUsed: [],
    calls: [],
    finalAnswer: "A neural network is a computer system modeled on the human brain, designed to recognize patterns and learn from data to make decisions."
  }
];

export default function ToolCallingLab() {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTools, setActiveTools] = useState({
    getWeather: true,
    getStockPrice: true,
    searchWeb: true
  });
  const [showSchemas, setShowSchemas] = useState(false);

  const preset = PRESETS[selectedPresetIdx];

  // Steps timeline mapping:
  // 0: Idle / Input
  // 1: LLM inspects input and generates prompt including available tools
  // 2: LLM produces Tool Calls (JSON)
  // 3: Parallel Tool Execution (Visual animations)
  // 4: Return Tool Outputs to LLM
  // 5: Synthesize and output Final Response

  const handleStepNext = () => {
    if (activeStep < 5) {
      setActiveStep(prev => prev + 1);
    } else {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    let timer;
    if (isRunning) {
      if (activeStep < 5) {
        // Dynamic wait based on step actions (simulated latency)
        let delay = 1500;
        if (activeStep === 3) delay = 2200; // Tool execution takes longer
        
        timer = setTimeout(() => {
          setActiveStep(prev => prev + 1);
        }, delay);
      } else {
        setIsRunning(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isRunning, activeStep]);

  const startSimulation = () => {
    setActiveStep(1);
    setIsRunning(true);
  };

  const resetSimulation = () => {
    setActiveStep(0);
    setIsRunning(false);
  };

  // Check if a tool is enabled
  const getFilteredCalls = () => {
    return preset.calls.filter(call => activeTools[call.tool]);
  };

  return (
    <div>
      <div className="header-section">
        <h2>Tool (Function) Calling & Parallel Executions</h2>
        <p>Large Language Models are static statistical engines. To interact with the real world (fetch live weather, look up database records, or make payments), they generate structured JSON objects indicating which "tool" to call and with what parameters. Parallel tool calling allows the model to fire multiple API requests simultaneously, dramatically saving time.</p>
      </div>

      <div className="theory-box">
        <h4><Info style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> The Tool Calling Loop</h4>
        <p>1. User provides prompt + Developer provides Tool Schemas → 2. LLM returns JSON arguments (does not execute them!) → 3. Application executes the API code → 4. Application feeds the raw results back to the LLM → 5. LLM reads results and speaks back in natural language.</p>
      </div>

      {/* Control Panel */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          {/* Preset Selector */}
          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Choose Scenario Preset</label>
            <select 
              className="input-field" 
              style={{ width: '320px' }}
              value={selectedPresetIdx}
              onChange={(e) => {
                setSelectedPresetIdx(Number(e.target.value));
                resetSimulation();
              }}
            >
              {PRESETS.map((p, idx) => (
                <option key={idx} value={idx}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* Toggle Tools */}
          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Available Tool Schemas</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {MOCK_TOOLS.map(t => (
                <button
                  key={t.name}
                  className={`btn ${activeTools[t.name] ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    fontSize: '12px', 
                    padding: '6px 12px',
                    background: activeTools[t.name] ? 'var(--primary-glow)' : 'transparent',
                    color: activeTools[t.name] ? 'var(--primary-accent)' : 'var(--text-secondary)',
                    borderColor: activeTools[t.name] ? 'var(--primary)' : 'var(--border-color)'
                  }}
                  onClick={() => {
                    setActiveTools(prev => ({ ...prev, [t.name]: !prev[t.name] }));
                    resetSimulation();
                  }}
                >
                  {t.name}()
                </button>
              ))}
            </div>
          </div>

          {/* Schema Viewer Toggle */}
          <button 
            className="btn btn-secondary"
            onClick={() => setShowSchemas(!showSchemas)}
            style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Code size={14} /> {showSchemas ? "Hide JSON Schemas" : "View JSON Schemas"}
          </button>
        </div>

        {/* JSON Schema Drawer */}
        {showSchemas && (
          <div style={{ marginTop: '16px', background: '#07080c', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px' }}>
            <h4 style={{ fontSize: '13px', color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><Settings size={14} /> LLM Tool Definition Schema (JSON-Schema format)</h4>
            <pre style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', overflowX: 'auto', maxHeight: '180px' }}>
              {JSON.stringify(MOCK_TOOLS.filter(t => activeTools[t.name]), null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Simulator Section */}
      <div className="grid-cols-2">
        {/* Left Side: Playback Timeline */}
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Layers style={{ color: 'var(--primary)' }} /> Live Loop Timeline
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '24px', borderLeft: '2px solid rgba(255,255,255,0.05)' }}>
            
            {/* Step 1: Query */}
            <div style={{ opacity: activeStep >= 1 ? 1 : 0.4, transition: 'all 0.3s' }}>
              <div style={{ 
                position: 'absolute', 
                left: '-9px', 
                width: '16px', 
                height: '16px', 
                borderRadius: '50%', 
                background: activeStep === 1 ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                border: activeStep === 1 ? '3px solid white' : 'none'
              }} />
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: activeStep === 1 ? 'var(--primary-accent)' : 'var(--text-primary)', marginBottom: '4px' }}>
                1. System Prompt & Query Packaging
              </h4>
              {activeStep >= 1 && (
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '10px 14px', fontSize: '13px' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '4px' }}>User Input:</div>
                  <div style={{ fontWeight: '500' }}>"{preset.query}"</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginTop: '8px', marginBottom: '4px' }}>System Instructions:</div>
                  <div style={{ fontStyle: 'italic', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    "You are an assistant with access to weather, stock, and web search tools. If the query requires tools, output tool calls in JSON formatting..."
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Tool Calls Generation */}
            <div style={{ opacity: activeStep >= 2 ? 1 : 0.4, transition: 'all 0.3s' }}>
              <div style={{ 
                position: 'absolute', 
                left: '-9px', 
                width: '16px', 
                height: '16px', 
                borderRadius: '50%', 
                background: activeStep === 2 ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                border: activeStep === 2 ? '3px solid white' : 'none'
              }} />
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: activeStep === 2 ? 'var(--primary-accent)' : 'var(--text-primary)', marginBottom: '4px' }}>
                2. LLM Tool Call Generation (JSON)
              </h4>
              {activeStep >= 2 && (
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '10px 14px', fontSize: '13px' }}>
                  {getFilteredCalls().length > 0 ? (
                    <div>
                      <div style={{ color: 'var(--accent-orange)', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px' }}>
                        ⚡ {getFilteredCalls().length} Parallel Tool Call(s) Detected:
                      </div>
                      <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)', overflowX: 'auto' }}>
                        {JSON.stringify(getFilteredCalls().map(c => ({ name: c.tool, arguments: c.args })), null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div style={{ color: 'var(--accent-green)', fontSize: '12px' }}>
                      ✓ No tool call required. LLM decides it can answer directly.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 3: Tool Execution */}
            <div style={{ opacity: activeStep >= 3 ? 1 : 0.4, transition: 'all 0.3s' }}>
              <div style={{ 
                position: 'absolute', 
                left: '-9px', 
                width: '16px', 
                height: '16px', 
                borderRadius: '50%', 
                background: activeStep === 3 ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                border: activeStep === 3 ? '3px solid white' : 'none'
              }} />
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: activeStep === 3 ? 'var(--primary-accent)' : 'var(--text-primary)', marginBottom: '4px' }}>
                3. Parallel Execution & Loading
              </h4>
              {activeStep >= 3 && (
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '12px', fontSize: '13px' }}>
                  {getFilteredCalls().length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px' }}>
                      {getFilteredCalls().map((c, i) => (
                        <div key={i} style={{ 
                          padding: '8px 10px', 
                          background: 'rgba(255,255,255,0.02)', 
                          borderRadius: '6px', 
                          border: '1px solid rgba(255,255,255,0.05)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px'
                        }}>
                          {activeStep === 3 ? (
                            <RefreshCw size={14} className="spin-icon" style={{ color: 'var(--accent-cyan)', animation: 'spin 1.5s linear infinite' }} />
                          ) : (
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-green)' }} />
                          )}
                          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>{c.tool}({Object.values(c.args)[0]})</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic' }}>
                      Skipped. (No API calls required)
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 4: Return Results */}
            <div style={{ opacity: activeStep >= 4 ? 1 : 0.4, transition: 'all 0.3s' }}>
              <div style={{ 
                position: 'absolute', 
                left: '-9px', 
                width: '16px', 
                height: '16px', 
                borderRadius: '50%', 
                background: activeStep === 4 ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                border: activeStep === 4 ? '3px solid white' : 'none'
              }} />
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: activeStep === 4 ? 'var(--primary-accent)' : 'var(--text-primary)', marginBottom: '4px' }}>
                4. API Tool Responses Feed
              </h4>
              {activeStep >= 4 && (
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '10px 14px', fontSize: '13px' }}>
                  {getFilteredCalls().length > 0 ? (
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '4px' }}>Feed back to LLM context:</div>
                      <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-green)', overflowX: 'auto' }}>
                        {JSON.stringify(getFilteredCalls().map(c => ({ role: "tool", name: c.tool, content: c.result })), null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic' }}>
                      Skipped.
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
            <button 
              className="btn btn-primary" 
              onClick={startSimulation}
              disabled={isRunning || activeStep === 5}
              style={{ flex: 1 }}
            >
              <Play size={16} /> Run Pipeline
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={handleStepNext}
              disabled={isRunning || activeStep === 5}
            >
              Step Forward
            </button>
            <button className="btn btn-secondary" onClick={resetSimulation}>
              Reset
            </button>
          </div>
        </div>

        {/* Right Side: Interactive Console */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Database style={{ color: 'var(--accent-cyan)' }} /> Execution Sandbox Output
          </h3>

          <div className="terminal" style={{ flexGrow: 1, minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
            <div className="terminal-header">
              <div className="terminal-dot dot-red" />
              <div className="terminal-dot dot-yellow" />
              <div className="terminal-dot dot-green" />
              <span style={{ color: 'var(--text-secondary)', marginLeft: '6px', fontSize: '11px', fontFamily: 'var(--font-sans)' }}>llm-engine-sandbox.js</span>
            </div>

            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>[SYSTEM]</span> Loaded LLM engine. Available tools: {Object.keys(activeTools).filter(k=>activeTools[k]).join(", ")}.
              </div>

              {activeStep >= 1 && (
                <div>
                  <span style={{ color: 'var(--accent-cyan)' }}>[USER]</span> {preset.query}
                </div>
              )}

              {activeStep >= 2 && (
                <div>
                  <span style={{ color: 'var(--primary-accent)' }}>[LLM]</span> Examining query...
                  {getFilteredCalls().length > 0 ? (
                    <div style={{ color: 'var(--accent-orange)', marginTop: '4px' }}>
                      » Generated {getFilteredCalls().length} tool calls. Pausing LLM execution...
                    </div>
                  ) : (
                    <div style={{ color: 'var(--accent-green)', marginTop: '4px' }}>
                      » Direct response path chosen. Continuing execution...
                    </div>
                  )}
                </div>
              )}

              {activeStep === 3 && (
                <div style={{ color: 'var(--accent-cyan)', animation: 'pulse 1.5s infinite' }}>
                  ⚡ Executing tool API requests in parallel... please wait.
                </div>
              )}

              {activeStep >= 4 && getFilteredCalls().length > 0 && (
                <div>
                  <span style={{ color: 'var(--accent-green)' }}>[SYSTEM]</span> API call resolutions complete. Context appended:
                  {getFilteredCalls().map((c, i) => (
                    <div key={i} style={{ color: 'var(--text-secondary)', paddingLeft: '12px', marginTop: '2px' }}>
                      ↳ {c.tool}() {"->"} {JSON.stringify(c.result)}
                    </div>
                  ))}
                </div>
              )}

              {activeStep >= 5 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', marginTop: '12px' }}>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>[FINAL OUTPUT]</span>
                  <div style={{ color: 'white', marginTop: '6px', lineHeight: '1.5', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '4px', borderLeft: '3px solid var(--primary)' }}>
                    {getFilteredCalls().length === preset.calls.length ? preset.finalAnswer : "One or more tools were disabled, leading to a partial or simulated reply based on active tools."}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}

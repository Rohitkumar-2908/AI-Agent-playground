import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, ShieldAlert, Cpu, RefreshCw, Info, HelpCircle } from 'lucide-react';

const PRESET_MESSAGES = [
  "Hi! I need help planning a software release.",
  "We are releasing version 2.0.0 tomorrow at 9 AM.",
  "Can you list the key steps we should take?",
  "We need to run migrations, build assets, and deploy.",
  "Perfect. Write a shell script to automate the build.",
  "Also, draft a release announcement email.",
  "Finally, schedule a post-deployment health check."
];

export default function MemoryLab() {
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [memoryStrategy, setMemoryStrategy] = useState("full"); // "full", "sliding", "summary"
  const [tokenLimit] = useState(150); // Small limit to show overflow quickly
  const chatEndRef = useRef(null);

  // Helper to simulate token counts (approx 1 token per 4 chars + base cost)
  const estimateTokens = (text) => {
    if (!text) return 0;
    return Math.ceil(text.length / 3.8);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle adding a message
  const handleSendMessage = (textToSend) => {
    const text = textToSend || userInput;
    if (!text.trim()) return;

    const userMsgTokens = estimateTokens(text);
    const newUserMsg = { sender: 'user', text, tokens: userMsgTokens, timestamp: Date.now() };

    // Simulate Agent Reply
    const agentReplies = [
      `I noted that. Let's make sure we track that step.`,
      `Understood. I will append that to our context.`,
      `Got it. I'm storing this in my working memory.`,
      `Excellent. Here is the automation code for that.`,
      `Let me summarize this task and continue.`,
      `Sure, that makes sense. What is the next task?`
    ];
    const replyText = agentReplies[messages.length % agentReplies.length];
    const agentMsgTokens = estimateTokens(replyText);
    const newAgentMsg = { sender: 'agent', text: replyText, tokens: agentMsgTokens, timestamp: Date.now() + 100 };

    setMessages(prev => [...prev, newUserMsg, newAgentMsg]);
    if (!textToSend) setUserInput("");
  };

  const handlePresetClick = () => {
    // Send next preset message
    const currentSentCount = messages.filter(m => m.sender === 'user').length;
    if (currentSentCount < PRESET_MESSAGES.length) {
      handleSendMessage(PRESET_MESSAGES[currentSentCount]);
    }
  };

  const resetChat = () => {
    setMessages([]);
  };

  // Compile prompt context view and active tokens based on strategy
  const getContextStatus = () => {
    let activeMessages = [];
    let inactiveMessages = [];
    let summaryBlock = null;
    let totalActiveTokens = 0;
    const baseSystemTokens = 20; // Base instructions cost

    if (memoryStrategy === 'full') {
      activeMessages = [...messages];
      totalActiveTokens = baseSystemTokens + messages.reduce((acc, m) => acc + m.tokens, 0);
    } 
    else if (memoryStrategy === 'sliding') {
      // Keep only last 4 messages active
      const slideIndex = Math.max(0, messages.length - 4);
      inactiveMessages = messages.slice(0, slideIndex);
      activeMessages = messages.slice(slideIndex);
      totalActiveTokens = baseSystemTokens + activeMessages.reduce((acc, m) => acc + m.tokens, 0);
    } 
    else if (memoryStrategy === 'summary') {
      // If messages count exceeds 4, summarize the older ones
      if (messages.length > 4) {
        const summarizeIndex = messages.length - 4;
        const summarizedMsgs = messages.slice(0, summarizeIndex);
        activeMessages = messages.slice(summarizeIndex);

        // Simulated summary text & token weight
        const summaryText = `System Summary: User and agent discussed deploying version 2.0.0 tomorrow, automating build scripts, and drafting emails.`;
        const summaryTokens = estimateTokens(summaryText);
        
        summaryBlock = { text: summaryText, tokens: summaryTokens };
        totalActiveTokens = baseSystemTokens + summaryTokens + activeMessages.reduce((acc, m) => acc + m.tokens, 0);
      } else {
        activeMessages = [...messages];
        totalActiveTokens = baseSystemTokens + messages.reduce((acc, m) => acc + m.tokens, 0);
      }
    }

    return {
      activeMessages,
      inactiveMessages,
      summaryBlock,
      totalActiveTokens,
      baseSystemTokens
    };
  };

  const { activeMessages, inactiveMessages, summaryBlock, totalActiveTokens, baseSystemTokens } = getContextStatus();
  const isOverflowed = totalActiveTokens > tokenLimit;

  return (
    <div>
      <div className="header-section">
        <h2>Short-Term Memory & Context Windows</h2>
        <p>LLMs are stateless; they have no native "memory" of prior turns. To sustain a chat, the application must bundle the entire conversation history into the prompt for every turn. As the history grows, it consumes more tokens, risking context window limit overflow.</p>
      </div>

      <div className="theory-box">
        <h4><Info style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> Memory Management Strategies</h4>
        <p>
          <strong>Full History:</strong> Pass everything. High quality, but overflows fast. <br />
          <strong>Sliding Window:</strong> Discard older messages. Context stays small, but the agent forgets prior details. <br />
          <strong>Memory Summarization:</strong> Periodically condense older messages into a compact system summary block. Saves tokens while preserving context.
        </p>
      </div>

      {/* Control buttons */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          
          {/* Strategy Select */}
          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Memory Strategy</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button 
                className={`btn ${memoryStrategy === 'full' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMemoryStrategy('full')}
                style={{ fontSize: '12px', padding: '6px 12px' }}
              >
                Full History
              </button>
              <button 
                className={`btn ${memoryStrategy === 'sliding' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMemoryStrategy('sliding')}
                style={{ fontSize: '12px', padding: '6px 12px' }}
              >
                Sliding Window
              </button>
              <button 
                className={`btn ${memoryStrategy === 'summary' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMemoryStrategy('summary')}
                style={{ fontSize: '12px', padding: '6px 12px' }}
              >
                Summarization
              </button>
            </div>
          </div>

          {/* Tokens Meter */}
          <div style={{ width: '280px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 'bold' }}>
              <span>Context Tokens Used</span>
              <span style={{ color: isOverflowed ? 'var(--accent-rose)' : 'var(--accent-cyan)', fontWeight: 'bold' }}>
                {totalActiveTokens} / {tokenLimit}
              </span>
            </div>
            
            {/* Meter Bar */}
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${Math.min(100, (totalActiveTokens / tokenLimit) * 100)}%`,
                  background: isOverflowed ? 'var(--accent-rose)' : 'linear-gradient(90deg, var(--accent-cyan), var(--primary))',
                  transition: 'width 0.3s ease'
                }} 
              />
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={handlePresetClick} disabled={messages.filter(m => m.sender === 'user').length >= PRESET_MESSAGES.length} style={{ fontSize: '12px' }}>
              + Feed Preset Msg
            </button>
            <button className="btn btn-secondary" onClick={resetChat} style={{ fontSize: '12px' }}>
              <RefreshCw size={12} /> Clear Chat
            </button>
          </div>

        </div>

        {/* Warning Indicator */}
        {isOverflowed && (
          <div style={{ 
            marginTop: '16px', 
            background: 'rgba(244,63,94,0.08)', 
            border: '1px solid rgba(244,63,94,0.3)', 
            color: 'var(--accent-rose)', 
            borderRadius: '6px', 
            padding: '10px 14px', 
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={16} />
            <strong>CONTEXT WINDOW OVERFLOW:</strong> Prompt has exceeded the token limit of {tokenLimit}! The LLM will reject this query or crash.
          </div>
        )}
      </div>

      {/* Simulator Columns */}
      <div className="grid-cols-2">
        {/* Chat UI */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '420px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontFamily: 'var(--font-heading)' }}>
            <MessageSquare style={{ color: 'var(--primary)' }} /> Interactive Chat
          </h3>

          {/* Messages Thread */}
          <div style={{ 
            flexGrow: 1, 
            background: 'var(--bg-input)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            padding: '16px', 
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            marginBottom: '12px'
          }}>
            {messages.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                Chat is empty. Type below or feed a preset message to see memory limits in action!
              </div>
            ) : (
              messages.map((m, idx) => (
                <div 
                  key={idx} 
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    background: m.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                    color: 'white',
                    borderRadius: m.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    padding: '8px 12px',
                    fontSize: '13px',
                    position: 'relative'
                  }}
                >
                  <div>{m.text}</div>
                  <span style={{ 
                    position: 'absolute', 
                    bottom: '-16px', 
                    right: m.sender === 'user' ? '4px' : 'auto', 
                    left: m.sender === 'agent' ? '4px' : 'auto', 
                    fontSize: '9px', 
                    color: 'var(--text-muted)' 
                  }}>
                    {m.tokens} tokens
                  </span>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Form Input */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            style={{ display: 'flex', gap: '8px' }}
          >
            <input 
              type="text"
              className="input-field"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Type message to agent..."
            />
            <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
              Send
            </button>
          </form>
        </div>

        {/* Prompt Context Inspector */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '420px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontFamily: 'var(--font-heading)' }}>
            <Cpu style={{ color: 'var(--accent-cyan)' }} /> Active LLM Context Window
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '11px', marginBottom: '12px' }}>
            This box visualizes exactly what is compiled and sent to the LLM backend for processing.
          </p>

          <div className="terminal" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <div className="terminal-header">
              <div className="terminal-dot dot-red" />
              <div className="terminal-dot dot-yellow" />
              <div className="terminal-dot dot-green" />
              <span style={{ color: 'var(--text-secondary)', marginLeft: '6px', fontSize: '10px', fontFamily: 'var(--font-sans)' }}>compiled_prompt.txt</span>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              
              {/* System Instructions Block */}
              <div style={{ border: '1px solid var(--border-glow)', background: 'var(--primary-glow)', padding: '6px 8px', borderRadius: '4px', color: 'var(--primary-accent)' }}>
                <strong>SYSTEM_PROMPT:</strong> You are a helpful assistant. Keep responses brief. (Tokens: {baseSystemTokens})
              </div>

              {/* Summarized block if strategy is summary */}
              {memoryStrategy === 'summary' && summaryBlock && (
                <div style={{ border: '1px solid rgba(249,115,22,0.3)', background: 'var(--accent-orange-glow)', padding: '6px 8px', borderRadius: '4px', color: 'var(--accent-orange)' }}>
                  <strong>[SUMMARY_BLOCK]:</strong> {summaryBlock.text} (Tokens: {summaryBlock.tokens})
                </div>
              )}

              {/* Inactive messages (Faded / Crossed out) */}
              {memoryStrategy === 'sliding' && inactiveMessages.map((m, idx) => (
                <div 
                  key={`inactive-${idx}`}
                  style={{ 
                    opacity: 0.25, 
                    textDecoration: 'line-through', 
                    fontSize: '11px', 
                    padding: '4px 6px', 
                    border: '1px dashed var(--border-color)', 
                    borderRadius: '4px' 
                  }}
                >
                  <strong>{m.sender.toUpperCase()}:</strong> {m.text} (Forgotten)
                </div>
              ))}

              {/* Active messages */}
              {activeMessages.map((m, idx) => (
                <div 
                  key={`active-${idx}`}
                  style={{ 
                    padding: '6px 8px', 
                    background: m.sender === 'user' ? 'rgba(6,182,212,0.03)' : 'rgba(255,255,255,0.01)', 
                    border: m.sender === 'user' ? '1px solid rgba(6,182,212,0.15)' : '1px solid rgba(255,255,255,0.05)',
                    borderRadius: '4px',
                    color: m.sender === 'user' ? '#06b6d4' : 'var(--text-primary)'
                  }}
                >
                  <strong>{m.sender.toUpperCase()}:</strong> {m.text} <span style={{ color: 'var(--text-muted)', fontSize: '9px' }}>({m.tokens} t)</span>
                </div>
              ))}

              {messages.length === 0 && (
                <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto' }}>
                  Awaiting chat messages to compile prompt...
                </div>
              )}
            </div>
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
        In production systems, sliding window memory is cost-effective, whereas summarization prevents the agent from losing important parameters (like the user name or destination rules).
      </div>
    </div>
  );
}

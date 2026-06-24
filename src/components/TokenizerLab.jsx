import React, { useState, useEffect } from 'react';
import { Cpu, RotateCcw, Play, Pause, ChevronRight, Info } from 'lucide-react';

// Simple vocabulary mapping for our live tokenizer demonstration
const SIMULATED_VOCAB = {
  "the": 201, "and": 202, "ing": 203, "ion": 204, "ent": 205, "for": 206, "that": 207,
  "thi": 208, "wit": 209, "her": 210, "you": 211, "ver": 212, "ant": 213, "gra": 214,
  "ity": 215, "lea": 216, "rn": 217, "play": 218, "ground": 219, "agent": 220,
  "anti": 221, "grav": 222, "gravity": 223, "learn": 224, "token": 225
};

export default function TokenizerLab() {
  // Live Tokenizer States
  const [inputText, setInputText] = useState("learning to learn in the antigravity playground");
  const [tokens, setTokens] = useState([]);
  
  // BPE Training States
  const [bpeCorpus, setBpeCorpus] = useState([
    { word: "hug", count: 10 },
    { word: "pug", count: 5 },
    { word: "hugs", count: 12 },
    { word: "pugs", count: 6 },
    { word: "hugged", count: 4 }
  ]);
  const [vocab, setVocab] = useState(['h', 'u', 'g', 'p', 's', 'e', 'd']);
  const [currentStep, setCurrentStep] = useState(0);
  const [pairFrequencies, setPairFrequencies] = useState({});
  const [isBpePlaying, setIsBpePlaying] = useState(false);
  const [bpeHistory, setBpeHistory] = useState([]);

  // Tokenization simulation logic
  useEffect(() => {
    // Basic greedy tokenizer simulation using SIMULATED_VOCAB and character fallbacks
    let text = inputText.toLowerCase();
    const resultTokens = [];
    let i = 0;
    
    while (i < text.length) {
      let matched = false;
      // Try to match longest vocab strings first
      const remaining = text.substring(i);
      const sortedKeys = Object.keys(SIMULATED_VOCAB).sort((a, b) => b.length - a.length);
      
      for (const key of sortedKeys) {
        if (remaining.startsWith(key)) {
          resultTokens.push({
            id: SIMULATED_VOCAB[key],
            text: text.substring(i, i + key.length)
          });
          i += key.length;
          matched = true;
          break;
        }
      }
      
      if (!matched) {
        // Character fallback
        const char = text[i];
        const code = char.charCodeAt(0);
        resultTokens.push({
          id: code,
          text: char
        });
        i++;
      }
    }
    setTokens(resultTokens);
  }, [inputText]);

  // BPE setup and calculations
  useEffect(() => {
    calculatePairs();
  }, [bpeCorpus]);

  useEffect(() => {
    let timer;
    if (isBpePlaying) {
      timer = setInterval(() => {
        performBpeStep();
      }, 1500);
    }
    return () => clearInterval(timer);
  }, [isBpePlaying, vocab, bpeCorpus]);

  const calculatePairs = () => {
    const pairs = {};
    bpeCorpus.forEach(item => {
      // Split corpus words into character arrays representing current state
      // E.g. "h u g" -> pairs: (h, u), (u, g)
      const parts = item.wordParts || item.word.split("");
      for (let i = 0; i < parts.length - 1; i++) {
        const pair = `${parts[i]} ${parts[i+1]}`;
        pairs[pair] = (pairs[pair] || 0) + item.count;
      }
    });
    setPairFrequencies(pairs);
  };

  const getMostFrequentPair = () => {
    let maxFreq = 0;
    let bestPair = null;
    Object.entries(pairFrequencies).forEach(([pair, freq]) => {
      if (freq > maxFreq) {
        maxFreq = freq;
        bestPair = pair;
      }
    });
    return { pair: bestPair, freq: maxFreq };
  };

  const performBpeStep = () => {
    const { pair, freq } = getMostFrequentPair();
    if (!pair || freq === 0) {
      setIsBpePlaying(false);
      return;
    }

    const [first, second] = pair.split(" ");
    const merged = first + second;
    
    // Save to history for undo / steps display
    setBpeHistory(prev => [...prev, { vocab: [...vocab], corpus: JSON.parse(JSON.stringify(bpeCorpus)), merged: pair }]);
    
    // Update vocab
    setVocab(prev => [...prev, merged]);
    
    // Update corpus parts
    const newCorpus = bpeCorpus.map(item => {
      const parts = item.wordParts || item.word.split("");
      const newParts = [];
      let i = 0;
      while (i < parts.length) {
        if (i < parts.length - 1 && parts[i] === first && parts[i+1] === second) {
          newParts.push(merged);
          i += 2;
        } else {
          newParts.push(parts[i]);
          i++;
        }
      }
      return { ...item, wordParts: newParts };
    });
    
    setBpeCorpus(newCorpus);
    setCurrentStep(prev => prev + 1);
  };

  const resetBpe = () => {
    setBpeCorpus([
      { word: "hug", count: 10 },
      { word: "pug", count: 5 },
      { word: "hugs", count: 12 },
      { word: "pugs", count: 6 },
      { word: "hugged", count: 4 }
    ]);
    setVocab(['h', 'u', 'g', 'p', 's', 'e', 'd']);
    setCurrentStep(0);
    setBpeHistory([]);
    setIsBpePlaying(false);
  };

  // Color mappings for tokens (cycling palette)
  const tokenColors = [
    'rgba(147, 51, 234, 0.25)', // Purple
    'rgba(6, 182, 212, 0.25)',   // Cyan
    'rgba(16, 185, 129, 0.25)',  // Green
    'rgba(249, 115, 22, 0.25)',  // Orange
    'rgba(244, 63, 94, 0.25)',   // Rose
    'rgba(234, 179, 8, 0.25)'    // Yellow
  ];

  const tokenBorderColors = [
    'rgba(147, 51, 234, 0.6)',
    'rgba(6, 182, 212, 0.6)',
    'rgba(16, 185, 129, 0.6)',
    'rgba(249, 115, 22, 0.6)',
    'rgba(244, 63, 94, 0.6)',
    'rgba(234, 179, 8, 0.6)'
  ];

  const mostFreqInfo = getMostFrequentPair();

  return (
    <div>
      <div className="header-section">
        <h2>Tokens & Tokenization (BPE)</h2>
        <p>Before an LLM processes text, it breaks sentences into "tokens" (subword segments) and converts them into numbers. Byte Pair Encoding (BPE) is the algorithm used to train these tokenizers by iteratively merging the most frequent adjacent character pairs.</p>
      </div>

      <div className="theory-box">
        <h4><Info style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> Why Tokenization Matters</h4>
        <p>LLMs don't read words like humans. They deal with high-dimensional vocabularies. If we tokenized by letters, inputs would be too long. If we tokenized by whole words, our vocabulary would be massive and unable to handle typos or new words. Subword tokenization (BPE) strikes the perfect balance.</p>
      </div>

      {/* Grid of Tokenizer and BPE */}
      <div className="grid-cols-2">
        {/* Live Tokenizer */}
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Cpu style={{ color: 'var(--primary)' }} /> Live Tokenizer Visualizer
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            Type any sentence to see it broken into token segments. Hover over segments to see their vocabulary integer IDs.
          </p>
          
          <textarea
            className="input-field textarea-field"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type text here..."
            style={{ marginBottom: '16px', fontSize: '14px' }}
          />

          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
            <div style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-accent)' }}>{inputText.length}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Characters</div>
            </div>
            <div style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--accent-cyan)' }}>{tokens.length}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tokens</div>
            </div>
            <div style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--accent-green)' }}>{(inputText.length / (tokens.length || 1)).toFixed(2)}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Chars / Token</div>
            </div>
          </div>

          <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Colored Token Output:</h4>
          <div style={{ 
            background: 'var(--bg-input)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            padding: '16px', 
            minHeight: '100px', 
            marginBottom: '20px', 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '4px',
            alignContent: 'flex-start',
            fontFamily: 'var(--font-sans)',
            fontSize: '15px'
          }}>
            {tokens.map((token, index) => {
              const colorIdx = index % tokenColors.length;
              return (
                <span 
                  key={index} 
                  title={`Token ID: ${token.id}`}
                  style={{
                    backgroundColor: tokenColors[colorIdx],
                    border: `1px solid ${tokenBorderColors[colorIdx]}`,
                    borderRadius: '4px',
                    padding: '2px 6px',
                    cursor: 'help',
                    display: 'inline-block',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {token.text === " " ? "␣" : token.text}
                </span>
              );
            })}
          </div>

          <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Token IDs Trace:</h4>
          <div style={{ 
            maxHeight: '120px', 
            overflowY: 'auto', 
            background: '#07080c', 
            borderRadius: '6px', 
            padding: '8px 12px', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '12px' 
          }}>
            <span style={{ color: 'var(--text-muted)' }}>[</span>
            {tokens.map((token, index) => (
              <span key={index}>
                <span style={{ color: 'var(--primary-accent)' }}>{token.id}</span>
                {index < tokens.length - 1 ? ", " : ""}
              </span>
            ))}
            <span style={{ color: 'var(--text-muted)' }}>]</span>
          </div>
        </div>

        {/* BPE Trainer */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-heading)' }}>
              <Cpu style={{ color: 'var(--accent-cyan)' }} /> BPE Interactive Trainer
            </h3>
            <span className="badge badge-purple">Step {currentStep}</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            Train a Byte Pair Encoding (BPE) vocabulary. Watch how frequent letter pairs in the corpus are merged into new tokens.
          </p>

          {/* Corpus View */}
          <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.05em' }}>Current Corpus & Counts</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {bpeCorpus.map((item, idx) => {
                const parts = item.wordParts || item.word.split("");
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                    <div>
                      {parts.map((p, i) => (
                        <span key={i} style={{ 
                          background: 'rgba(255,255,255,0.04)', 
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '4px',
                          padding: '1px 5px',
                          marginRight: '4px',
                          display: 'inline-block'
                        }}>{p}</span>
                      ))}
                      <span style={{ color: 'var(--text-muted)' }}>(__s__)</span>
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>count: {item.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Pairs and Vocabulary */}
          <div className="grid-cols-2" style={{ gap: '16px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px' }}>
              <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.05em' }}>Most Frequent Pairs</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '110px', overflowY: 'auto' }}>
                {Object.entries(pairFrequencies).sort((a,b) => b[1] - a[1]).slice(0, 4).map(([pair, count], idx) => {
                  const isTop = mostFreqInfo.pair === pair;
                  return (
                    <div key={idx} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      fontSize: '12px', 
                      fontFamily: 'var(--font-mono)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: isTop ? 'var(--accent-cyan-glow)' : 'transparent',
                      color: isTop ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                      border: isTop ? '1px solid rgba(6,182,212,0.3)' : '1px solid transparent'
                    }}>
                      <span>"{pair}"</span>
                      <span>{count} occurrences</span>
                    </div>
                  );
                })}
                {Object.keys(pairFrequencies).length === 0 && (
                  <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic' }}>No more pairs to merge</div>
                )}
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px' }}>
              <h4 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.05em' }}>Vocabulary ({vocab.length})</h4>
              <div style={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                gap: '4px', 
                maxHeight: '110px', 
                overflowY: 'auto',
                alignContent: 'flex-start'
              }}>
                {vocab.map((v, idx) => {
                  const isNew = idx >= 7; // Highlight merged tokens
                  return (
                    <span key={idx} style={{ 
                      fontSize: '11px', 
                      fontFamily: 'var(--font-mono)',
                      background: isNew ? 'var(--primary-glow)' : 'rgba(255,255,255,0.05)',
                      color: isNew ? 'var(--primary-accent)' : 'var(--text-secondary)',
                      border: isNew ? '1px solid rgba(147,51,234,0.3)' : '1px solid var(--border-color)',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>{v}</span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button 
              className="btn btn-primary" 
              onClick={performBpeStep}
              disabled={!mostFreqInfo.pair || isBpePlaying}
              style={{ flex: 1 }}
            >
              <ChevronRight size={16} /> Merge Next Pair
            </button>

            <button 
              className="btn btn-secondary" 
              onClick={() => setIsBpePlaying(!isBpePlaying)}
              disabled={!mostFreqInfo.pair}
              style={{ 
                borderColor: isBpePlaying ? 'var(--accent-orange)' : 'var(--border-color)',
                color: isBpePlaying ? 'var(--accent-orange)' : 'var(--text-primary)'
              }}
            >
              {isBpePlaying ? <Pause size={16} /> : <Play size={16} />}
              {isBpePlaying ? "Pause" : "Auto Play"}
            </button>

            <button className="btn btn-secondary" onClick={resetBpe} title="Reset simulation">
              <RotateCcw size={16} />
            </button>
          </div>

          {/* Log Message */}
          {mostFreqInfo.pair ? (
            <div style={{ 
              marginTop: '12px', 
              fontSize: '12px', 
              color: 'var(--text-secondary)', 
              background: 'rgba(255,255,255,0.02)', 
              padding: '8px 12px', 
              borderRadius: '6px',
              borderLeft: '3px solid var(--accent-cyan)'
            }}>
              Next merge suggestion: <strong>"{mostFreqInfo.pair.split(" ").join(" + ")}"</strong> (f = {mostFreqInfo.freq}) to form <strong>"{mostFreqInfo.pair.split(" ").join("")}"</strong>.
            </div>
          ) : (
            <div style={{ 
              marginTop: '12px', 
              fontSize: '12px', 
              color: 'var(--accent-green)', 
              background: 'rgba(16,185,129,0.05)', 
              padding: '8px 12px', 
              borderRadius: '6px',
              borderLeft: '3px solid var(--accent-green)'
            }}>
              Training complete! All available pairs have been merged.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Compass, List, Info, HelpCircle } from 'lucide-react';

// Predefined database sentences with static 2D layout coordinates
// Grouped into three distinct semantic clusters: Animals, Tech, Food
const DB_DOCUMENTS = [
  // Animals/Pets (Cluster Center: X=150, Y=130)
  { id: 1, text: "A fluffy golden retriever puppy playing with a ball", category: "Animals", x: 120, y: 100 },
  { id: 2, text: "Cats like to sleep in sunny warm spots around the house", category: "Animals", x: 180, y: 110 },
  { id: 3, text: "A playful little kitten chasing a ball of red yarn", category: "Animals", x: 140, y: 160 },
  { id: 4, text: "The intelligent border collie was herding sheep on the farm", category: "Animals", x: 90, y: 140 },

  // Technology/Coding (Cluster Center: X=400, Y=350)
  { id: 5, text: "Python is a very popular programming language for AI development", category: "Tech", x: 370, y: 330 },
  { id: 6, text: "React is a modern Javascript library for building interactive user interfaces", category: "Tech", x: 430, y: 340 },
  { id: 7, text: "Writing clean code and adding unit tests is an important skill", category: "Tech", x: 410, y: 390 },
  { id: 8, text: "Git helps software engineers manage version history and collaborate on repositories", category: "Tech", x: 350, y: 370 },

  // Food/Cooking (Cluster Center: X=650, Y=130)
  { id: 9, text: "Baking a fresh, warm loaf of sourdough bread at home is rewarding", category: "Food", x: 620, y: 100 },
  { id: 10, text: "A delicious slice of warm apple pie topped with vanilla ice cream", category: "Food", x: 680, y: 110 },
  { id: 11, text: "I love eating a hot bowl of spicy ramen noodles on a cold day", category: "Food", x: 640, y: 160 },
  { id: 12, text: "Italian pasta with slow-cooked marinara sauce and fresh basil leaves", category: "Food", x: 710, y: 140 }
];

// Helper: Extract character trigrams
function getTrigrams(text) {
  const normalized = " " + text.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ") + " ";
  const trigrams = [];
  for (let i = 0; i < normalized.length - 2; i++) {
    trigrams.push(normalized.substring(i, i + 3));
  }
  return trigrams;
}

export default function EmbeddingsLab() {
  const [searchQuery, setSearchQuery] = useState("cooking pasta and baking warm bread");
  const [results, setResults] = useState([]);
  const [queryPos, setQueryPos] = useState({ x: 400, y: 220 });

  // Compute vocabulary, document frequencies, and IDF table
  const vectorizerData = useMemo(() => {
    // Collect trigram frequencies across documents
    const docTrigrams = DB_DOCUMENTS.map(doc => getTrigrams(doc.text));
    const allTrigrams = new Set(docTrigrams.flat());
    const df = {};
    
    allTrigrams.forEach(tg => {
      df[tg] = 0;
      docTrigrams.forEach(docTg => {
        if (docTg.includes(tg)) {
          df[tg]++;
        }
      });
    });

    const N = DB_DOCUMENTS.length;
    const idf = {};
    Object.entries(df).forEach(([tg, count]) => {
      // Standard smoothed IDF formula
      idf[tg] = Math.log(1 + N / count);
    });

    // Generate TF-IDF vectors for all documents
    const docVectors = DB_DOCUMENTS.map((doc, docIdx) => {
      const tgList = docTrigrams[docIdx];
      const tf = {};
      tgList.forEach(tg => {
        tf[tg] = (tf[tg] || 0) + 1;
      });

      const vector = {};
      Object.entries(tf).forEach(([tg, count]) => {
        vector[tg] = count * (idf[tg] || 0);
      });

      // Calculate L2 magnitude for normalization
      let sumSq = 0;
      Object.values(vector).forEach(val => { sumSq += val * val; });
      const magnitude = Math.sqrt(sumSq);

      return { id: doc.id, vector, magnitude };
    });

    return { idf, docVectors };
  }, []);

  // Compute similarities when search query changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      setQueryPos({ x: 400, y: 220 }); // Reset to middle
      return;
    }

    const { idf, docVectors } = vectorizerData;
    const queryTrigrams = getTrigrams(searchQuery);
    
    // Compute Query TF-IDF vector
    const queryTf = {};
    queryTrigrams.forEach(tg => {
      queryTf[tg] = (queryTf[tg] || 0) + 1;
    });

    const queryVector = {};
    Object.entries(queryTf).forEach(([tg, count]) => {
      if (idf[tg]) {
        queryVector[tg] = count * idf[tg];
      }
    });

    let qSumSq = 0;
    Object.values(queryVector).forEach(val => { qSumSq += val * val; });
    const qMagnitude = Math.sqrt(qSumSq);

    // Calculate Cosine Similarity for each document
    const similarityResults = docVectors.map(docVec => {
      const doc = DB_DOCUMENTS.find(d => d.id === docVec.id);
      if (qMagnitude === 0 || docVec.magnitude === 0) {
        return { ...doc, score: 0 };
      }

      // Dot product
      let dotProduct = 0;
      Object.entries(queryVector).forEach(([tg, val]) => {
        if (docVec.vector[tg]) {
          dotProduct += val * docVec.vector[tg];
        }
      });

      const score = dotProduct / (qMagnitude * docVec.magnitude);
      return {
        ...doc,
        score: score
      };
    });

    // Sort results by score desc
    const sorted = similarityResults.sort((a, b) => b.score - a.score);
    setResults(sorted);

    // Dynamic 2D projection:
    // Place the query coordinate as a weighted average of document coordinates,
    // using similarity score as the weight (with a small baseline to avoid snapping to corner).
    let weightSum = 0;
    let xSum = 0;
    let ySum = 0;

    similarityResults.forEach(res => {
      // Amplify differences with exponent (e.g. score^3) to give closer nodes more pull
      const weight = Math.pow(res.score, 3);
      weightSum += weight;
      xSum += res.x * weight;
      ySum += res.y * weight;
    });

    if (weightSum > 0.001) {
      setQueryPos({
        x: xSum / weightSum,
        y: ySum / weightSum
      });
    } else {
      // If no semantic match, place in the absolute center
      setQueryPos({ x: 400, y: 220 });
    }

  }, [searchQuery, vectorizerData]);

  // Color mapping by category
  const categoryColors = {
    Animals: '#10b981', // Green
    Tech: '#9333ea',    // Purple
    Food: '#f97316'     // Orange
  };

  const topResult = results[0];

  return (
    <div>
      <div className="header-section">
        <h2>Embeddings & Semantic Search</h2>
        <p>An embedding is a vector (a list of numbers) representing the semantic meaning of text. Similar sentences are placed close together in this high-dimensional coordinate space. Semantic search matches queries by distance (cosine similarity) rather than exact word matching.</p>
      </div>

      <div className="theory-box">
        <h4><Info style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px', width: '16px' }} /> Cosine Similarity</h4>
        <p>To find how similar two sentences are, we calculate the angle between their embedding vectors. If they point in the exact same direction, their cosine similarity is <code>1.00</code>. If they are orthogonal (unrelated), it is <code>0.00</code>. We simulate this vector math in real-time below.</p>
      </div>

      {/* Grid */}
      <div className="grid-cols-2">
        {/* SVG Space Mapping */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>
            <Compass style={{ color: 'var(--primary)' }} /> 2D Vector Space Projection
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            Watch the <span style={{ color: '#06b6d4', fontWeight: 'bold' }}>Query Node</span> pull towards the closest matching document groups dynamically.
          </p>

          {/* SVG Map */}
          <div style={{ 
            background: '#07080c', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            flexGrow: 1, 
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '400px'
          }}>
            <svg viewBox="0 0 800 480" style={{ width: '100%', height: '100%', display: 'block' }}>
              {/* Grid lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Cluster Background Labels */}
              <text x="150" y="50" textAnchor="middle" fill="rgba(16, 185, 129, 0.08)" fontSize="28" fontWeight="800" fontFamily="var(--font-heading)">ANIMALS</text>
              <text x="400" y="440" textAnchor="middle" fill="rgba(147, 51, 234, 0.08)" fontSize="28" fontWeight="800" fontFamily="var(--font-heading)">TECHNOLOGY</text>
              <text x="650" y="50" textAnchor="middle" fill="rgba(249, 115, 22, 0.08)" fontSize="28" fontWeight="800" fontFamily="var(--font-heading)">FOOD & COOKING</text>

              {/* Distance lines connecting query to nodes */}
              {results.map(res => {
                if (res.score < 0.05) return null;
                const strokeWidth = res.score * 4;
                const opacity = Math.max(0.1, res.score);
                const isClosest = topResult && topResult.id === res.id && res.score > 0.1;
                
                return (
                  <line 
                    key={`line-${res.id}`}
                    x1={queryPos.x}
                    y1={queryPos.y}
                    x2={res.x}
                    y2={res.y}
                    stroke={isClosest ? '#06b6d4' : categoryColors[res.category]}
                    strokeWidth={strokeWidth}
                    strokeOpacity={opacity}
                    strokeDasharray={isClosest ? '4,4' : 'none'}
                  />
                );
              })}

              {/* Document Nodes */}
              {DB_DOCUMENTS.map(doc => {
                const searchRes = results.find(r => r.id === doc.id);
                const score = searchRes ? searchRes.score : 0;
                const isClosest = topResult && topResult.id === doc.id && score > 0.1;
                
                return (
                  <g key={doc.id}>
                    {/* Ring highlight if closest */}
                    {isClosest && (
                      <circle 
                        cx={doc.x} 
                        cy={doc.y} 
                        r="18" 
                        fill="none" 
                        stroke="#06b6d4" 
                        strokeWidth="2"
                        strokeOpacity="0.8"
                      >
                        <animate attributeName="r" values="8;18;8" dur="2s" repeatCount="indefinite" />
                        <animate attributeName="stroke-opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    
                    {/* Core node */}
                    <circle 
                      cx={doc.x} 
                      cy={doc.y} 
                      r={6 + (score * 6)} 
                      fill={categoryColors[doc.category]} 
                      style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                    />
                    
                    {/* Tooltip trigger */}
                    <circle 
                      cx={doc.x} 
                      cy={doc.y} 
                      r="16" 
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                    >
                      <title>{`[${doc.category}] "${doc.text}"`}</title>
                    </circle>
                  </g>
                );
              })}

              {/* Live Query Node */}
              <g>
                {/* Radar outer rings */}
                <circle cx={queryPos.x} cy={queryPos.y} r="25" fill="none" stroke="#06b6d4" strokeWidth="1.5" strokeOpacity="0.3">
                  <animate attributeName="r" values="6;25" dur="1.5s" repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="0.5;0" dur="1.5s" repeatCount="indefinite" />
                </circle>
                <circle cx={queryPos.x} cy={queryPos.y} r="10" fill="none" stroke="#06b6d4" strokeWidth="1.5" strokeOpacity="0.5" />
                {/* Center point */}
                <circle cx={queryPos.x} cy={queryPos.y} r="6" fill="#06b6d4" />
                
                <text x={queryPos.x} y={queryPos.y - 14} textAnchor="middle" fill="#06b6d4" fontSize="11" fontWeight="bold" fontFamily="var(--font-heading)">Query</text>
              </g>
            </svg>

            {/* Float Legend */}
            <div style={{ 
              position: 'absolute', 
              bottom: '12px', 
              left: '12px', 
              background: 'rgba(10,11,16,0.9)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '6px', 
              padding: '8px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '11px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: categoryColors.Animals }} />
                <span style={{ color: 'var(--text-secondary)' }}>Animals / Nature</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: categoryColors.Tech }} />
                <span style={{ color: 'var(--text-secondary)' }}>Technology / Coding</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: categoryColors.Food }} />
                <span style={{ color: 'var(--text-secondary)' }}>Food / Baking</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4' }} />
                <span style={{ color: '#06b6d4', fontWeight: 'bold' }}>Current Query</span>
              </div>
            </div>
          </div>
        </div>

        {/* Semantic Search Interface */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
            <Search style={{ color: 'var(--accent-cyan)' }} /> Semantic Search Console
          </h3>
          
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <input
              type="text"
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type queries like 'cat sleeping' or 'React coders'..."
              style={{ paddingLeft: '40px' }}
            />
            <Search 
              size={16} 
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
            />
          </div>

          <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            <List size={16} /> Similarity Rankings
          </h4>

          {/* Results List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', flexGrow: 1, maxHeight: '315px' }}>
            {results.map((res, idx) => {
              const isMatch = res.score > 0.1;
              const isTop = idx === 0 && res.score > 0.1;
              
              return (
                <div 
                  key={res.id} 
                  style={{
                    background: isTop ? 'rgba(6,182,212,0.06)' : 'rgba(255,255,255,0.01)',
                    border: isTop ? '1px solid rgba(6,182,212,0.3)' : '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ flexGrow: 1 }}>
                    <span 
                      className="badge" 
                      style={{ 
                        background: isTop ? 'var(--accent-cyan-glow)' : 'rgba(255,255,255,0.04)',
                        color: isTop ? '#06b6d4' : categoryColors[res.category],
                        fontSize: '9px',
                        padding: '2px 6px',
                        marginBottom: '6px'
                      }}
                    >
                      {res.category}
                    </span>
                    <div style={{ 
                      fontSize: '13px', 
                      color: isMatch ? 'var(--text-primary)' : 'var(--text-muted)',
                      textDecoration: isMatch ? 'none' : 'line-through',
                      lineHeight: '1.4'
                    }}>
                      {res.text}
                    </div>
                  </div>
                  
                  {/* Score Indicator */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ 
                      fontSize: '15px', 
                      fontFamily: 'var(--font-mono)', 
                      fontWeight: 'bold',
                      color: isTop ? '#06b6d4' : (isMatch ? 'var(--text-primary)' : 'var(--text-muted)')
                    }}>
                      {res.score.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>sim</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ 
            marginTop: '16px', 
            fontSize: '12px', 
            color: 'var(--text-muted)', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px'
          }}>
            <HelpCircle size={14} />
            Try searching: <em>"puppy barking"</em>, <em>"git versioning"</em> or <em>"apple pie recipe"</em>.
          </div>
        </div>
      </div>
    </div>
  );
}

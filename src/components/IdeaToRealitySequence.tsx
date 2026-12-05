import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { NARRATIVE_STAGES } from '../data/portfolioData';
import type { NarrativeStage } from '../types/portfolio';

interface IdeaToRealitySequenceProps {
  onExploreWork: () => void;
  onStartProject: (presetType?: string) => void;
}

function StageVisualCanvas({ stageId }: { stageId: NarrativeStage['id'] }) {
  return (
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0C11] p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="atelier-grid-bg pointer-events-none absolute inset-0 opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(155,123,255,0.16),rgba(118,184,255,0.06)_42%,transparent_72%)]"
      />

      <AnimatePresence mode="wait">
        {stageId === 'idea' && (
          <motion.svg
            key="visual-idea"
            viewBox="0 0 400 300"
            role="img"
            aria-label="Abstract luminous sphere representing an initial product idea"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full w-full max-w-[360px]"
          >
            <defs>
              <radialGradient id="ideaOrb" cx="42%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#F3F2F0" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#9B7BFF" stopOpacity="0.7" />
                <stop offset="75%" stopColor="#76B8FF" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#090A0D" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="150" r="102" fill="none" stroke="rgba(255,255,255,0.09)" strokeDasharray="3 6" />
            <circle cx="200" cy="150" r="74" fill="none" stroke="rgba(155,123,255,0.38)" strokeWidth="1.2" />
            <circle cx="200" cy="150" r="52" fill="url(#ideaOrb)" />
            <circle cx="200" cy="150" r="8" fill="#F3F2F0" />
            <text x="200" y="276" textAnchor="middle" fill="#9296A3" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              01 · PROBLEM SIGNAL ISOLATED
            </text>
          </motion.svg>
        )}

        {stageId === 'think' && (
          <motion.svg
            key="visual-think"
            viewBox="0 0 400 300"
            role="img"
            aria-label="Interconnected semantic graph representing structured systems thinking"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full w-full max-w-[360px]"
          >
            {/* Edges */}
            <g stroke="rgba(155,123,255,0.45)" strokeWidth="1.25">
              <line x1="95" y1="150" x2="175" y2="95" />
              <line x1="95" y1="150" x2="175" y2="205" />
              <line x1="175" y1="95" x2="265" y2="115" />
              <line x1="175" y1="95" x2="265" y2="185" />
              <line x1="175" y1="205" x2="265" y2="185" />
              <line x1="175" y1="205" x2="265" y2="115" />
              <line x1="265" y1="115" x2="320" y2="150" />
              <line x1="265" y1="185" x2="320" y2="150" />
              <line x1="175" y1="95" x2="175" y2="205" stroke="rgba(118,184,255,0.4)" strokeDasharray="3 4" />
            </g>
            {/* Nodes */}
            {[
              { cx: 95, cy: 150, label: 'Input', accent: '#76B8FF' },
              { cx: 175, cy: 95, label: 'Schema', accent: '#9B7BFF' },
              { cx: 175, cy: 205, label: 'Context', accent: '#9B7BFF' },
              { cx: 265, cy: 115, label: 'Retrieval', accent: '#76B8FF' },
              { cx: 265, cy: 185, label: 'Guardrail', accent: '#76B8FF' },
              { cx: 320, cy: 150, label: 'Outcome', accent: '#F3F2F0' },
            ].map((node) => (
              <g key={node.label}>
                <circle cx={node.cx} cy={node.cy} r="18" fill="#111319" stroke={node.accent} strokeWidth="1.5" />
                <circle cx={node.cx} cy={node.cy} r="4" fill={node.accent} />
                <text
                  x={node.cx}
                  y={node.cy + 31}
                  textAnchor="middle"
                  fill="#C4C7D2"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            ))}
            <text x="200" y="276" textAnchor="middle" fill="#9296A3" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              02 · INTERCONNECTED SYSTEM GRAPH
            </text>
          </motion.svg>
        )}

        {stageId === 'engineer' && (
          <motion.svg
            key="visual-engineer"
            viewBox="0 0 400 300"
            role="img"
            aria-label="Isometric three-layer software architecture stack"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full w-full max-w-[360px]"
          >
            {/* Isometric Stacked Layers */}
            {/* Bottom Layer: Data & Sheets / Firestore */}
            <polygon
              points="200,175 315,212 200,248 85,212"
              fill="#111319"
              stroke="rgba(118,184,255,0.55)"
              strokeWidth="1.4"
            />
            <text x="200" y="216" textAnchor="middle" fill="#76B8FF" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              DATA · FAISS · FIRESTORE · SHEETS
            </text>

            {/* Middle Layer: FastAPI & LLM Pipeline */}
            <polygon
              points="200,118 315,155 200,191 85,155"
              fill="#191C24"
              stroke="rgba(155,123,255,0.75)"
              strokeWidth="1.5"
            />
            <text x="200" y="159" textAnchor="middle" fill="#F3F2F0" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              ENGINE · FASTAPI · GEMINI · RAG
            </text>

            {/* Top Layer: Typed Product Interface */}
            <polygon
              points="200,62 315,99 200,135 85,99"
              fill="#141722"
              stroke="rgba(243,242,240,0.65)"
              strokeWidth="1.4"
            />
            <text x="200" y="103" textAnchor="middle" fill="#F3F2F0" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              CLIENT · REACT · TYPESCRIPT
            </text>

            {/* Vertical Data Conduits */}
            <line x1="150" y1="115" x2="150" y2="210" stroke="rgba(155,123,255,0.35)" strokeDasharray="3 3" />
            <line x1="250" y1="115" x2="250" y2="210" stroke="rgba(118,184,255,0.35)" strokeDasharray="3 3" />

            <text x="200" y="276" textAnchor="middle" fill="#9296A3" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              03 · FULL-STACK &amp; AI ARCHITECTURE
            </text>
          </motion.svg>
        )}

        {stageId === 'build' && (
          <motion.svg
            key="visual-build"
            viewBox="0 0 400 300"
            role="img"
            aria-label="Clean deployed software product interface wireframe"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full w-full max-w-[360px]"
          >
            <rect
              x="44"
              y="40"
              width="312"
              height="205"
              rx="12"
              fill="#111319"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.4"
            />
            <line x1="44" y1="70" x2="356" y2="70" stroke="rgba(255,255,255,0.09)" />
            <rect x="62" y="51" width="54" height="8" rx="3" fill="#9B7BFF" />
            <rect x="282" y="50" width="56" height="10" rx="4" fill="rgba(118,184,255,0.22)" stroke="#76B8FF" strokeWidth="0.8" />

            {/* Left Workspace Panel */}
            <rect x="60" y="86" width="128" height="142" rx="8" fill="#191C24" stroke="rgba(255,255,255,0.08)" />
            <rect x="72" y="102" width="84" height="8" rx="3" fill="#F3F2F0" />
            <rect x="72" y="118" width="102" height="5" rx="2" fill="#9296A3" opacity="0.6" />
            <rect x="72" y="129" width="90" height="5" rx="2" fill="#9296A3" opacity="0.45" />
            <rect x="72" y="150" width="102" height="28" rx="5" fill="#090A0D" stroke="rgba(155,123,255,0.45)" />
            <rect x="72" y="188" width="68" height="22" rx="5" fill="#9B7BFF" />

            {/* Right Output / Chart Panel */}
            <rect x="200" y="86" width="140" height="66" rx="8" fill="#191C24" stroke="rgba(255,255,255,0.08)" />
            <polyline
              points="214,136 240,122 268,128 296,104 326,98"
              fill="none"
              stroke="#76B8FF"
              strokeWidth="2"
            />
            <rect x="200" y="162" width="140" height="66" rx="8" fill="#191C24" stroke="rgba(255,255,255,0.08)" />
            <rect x="214" y="176" width="96" height="6" rx="2" fill="#9B7BFF" opacity="0.8" />
            <rect x="214" y="190" width="112" height="5" rx="2" fill="#9296A3" opacity="0.55" />
            <rect x="214" y="202" width="88" height="5" rx="2" fill="#9296A3" opacity="0.4" />

            <text x="200" y="276" textAnchor="middle" fill="#9296A3" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              04 · SHIPPED DIGITAL PRODUCT
            </text>
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
}

export function IdeaToRealitySequence({
  onExploreWork,
  onStartProject,
}: IdeaToRealitySequenceProps) {
  const [activeId, setActiveId] = useState<NarrativeStage['id']>('idea');
  const activeStage = NARRATIVE_STAGES.find((s) => s.id === activeId) ?? NARRATIVE_STAGES[0];

  return (
    <section id="sequence" className="border-b border-white/[0.08] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#9B7BFF]">The Idea-to-Reality Sequence</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3F2F0] sm:text-4xl">
              From imagination to implementation.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#9296A3]">
            Step through how a raw product idea evolves into interconnected logic, engineered
            architecture, and shipped software.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: 4 Interactive Narrative Chapters */}
          <div className="space-y-2.5 lg:col-span-6" role="tablist" aria-label="Idea to Reality stages">
            {NARRATIVE_STAGES.map((stage) => {
              const isActive = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(stage.id)}
                  className={`w-full rounded-xl border p-4 sm:p-5 text-left transition-colors duration-150 ${
                    isActive
                      ? 'border-[#9B7BFF]/70 bg-[#191C24]'
                      : 'border-white/[0.08] bg-[#111319] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-xs text-[#9296A3] tabular-nums">
                      <span className={isActive ? 'text-[#9B7BFF]' : ''}>{stage.step}</span>
                      <span aria-hidden="true" className="mx-2 text-white/20">
                        ·
                      </span>
                      <span className={isActive ? 'text-[#F3F2F0]' : ''}>{stage.label}</span>
                      <span aria-hidden="true" className="mx-2 text-white/20">
                        ·
                      </span>
                      <span>{stage.chapter}</span>
                    </p>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-[#F3F2F0]">
                    {stage.headline}
                  </h3>

                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className="mt-2.5"
                    >
                      <p className="text-sm leading-relaxed text-[#B8BCC8]">{stage.detail}</p>
                      <p className="mt-3 font-mono text-[11px] text-[#76B8FF]">{stage.artifact}</p>
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Live Morphing Engineering Visual + Quick Action */}
          <div className="lg:col-span-6">
            <StageVisualCanvas stageId={activeStage.id} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111319] px-5 py-4">
              <p className="text-xs leading-relaxed text-[#9296A3]">
                Have a problem worth engineering? Start with a discovery brief or inspect shipped
                systems.
              </p>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreWork}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#F3F2F0] whitespace-nowrap transition-colors hover:text-[#9B7BFF]"
                >
                  <span>Inspect Work</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartProject('Start a Project')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#76B8FF] whitespace-nowrap transition-colors hover:text-white"
                >
                  <span>Start a Build</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

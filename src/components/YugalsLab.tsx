import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Loader2, Search, Sparkles } from 'lucide-react';
import {
  ALLOWED_LAB_CATEGORIES,
  filterLabIdeas,
  sanitizeExternalUrl,
} from '../utils/portfolioLogic';
import type {
  LabCategory,
  LabIdea,
  MvpBlueprint,
  RagQueryResult,
} from '../types/portfolio';

interface YugalsLabProps {
  ideas: LabIdea[];
}

const SAMPLE_IDEAS = [
  'Automate weekly investor updates and CRM lead briefs from Notion notes and inbound forms for a 5-person SaaS team.',
  'Build a citation-grounded policy handbook assistant for an HR operations team using internal PDFs.',
  'Create a lightweight appointment triage & follow-up portal for a multi-doctor dental clinic in Delhi NCR.',
];

const SAMPLE_RAG_QUESTIONS: Record<string, string[]> = {
  medichat_clinical: [
    'How does MediChat reduce hallucinations and expose source citations?',
    'What is MediChat’s clinical safety boundary?',
  ],
  env_policy: [
    'How does the Environmental Intelligence platform structure policy recommendations?',
    'What distinguishes implemented hackathon features from the future roadmap?',
  ],
};

export function YugalsLab({ ideas }: YugalsLabProps) {
  const [activeTab, setActiveTab] = useState<'playground' | 'ideas'>('playground');
  const [activeTool, setActiveTool] = useState<'architect' | 'rag'>('architect');
  const [selectedCategory, setSelectedCategory] = useState<LabCategory>('All');

  // AI Idea-to-MVP Architect state
  const [ideaPrompt, setIdeaPrompt] = useState(SAMPLE_IDEAS[0]);
  const [audience, setAudience] = useState('Early-Stage Startup Founders');
  const [constraint, setConstraint] = useState('Cost-Conscious 3-Week MVP');
  const [architectLoading, setArchitectLoading] = useState(false);
  const [architectError, setArchitectError] = useState('');
  const [blueprint, setBlueprint] = useState<MvpBlueprint | null>(null);

  // Document RAG Pipeline Explorer state
  const [corpusId, setCorpusId] = useState<'medichat_clinical' | 'env_policy' | 'custom'>(
    'medichat_clinical'
  );
  const [customExcerpt, setCustomExcerpt] = useState('');
  const [ragQuestion, setRagQuestion] = useState(SAMPLE_RAG_QUESTIONS.medichat_clinical[0]);
  const [ragLoading, setRagLoading] = useState(false);
  const [ragError, setRagError] = useState('');
  const [ragResult, setRagResult] = useState<RagQueryResult | null>(null);

  const visibleIdeas = filterLabIdeas(ideas, selectedCategory, false);
  const categories: LabCategory[] = ['All', ...ALLOWED_LAB_CATEGORIES];

  async function handleRunArchitect(e: React.FormEvent) {
    e.preventDefault();
    setArchitectError('');
    setArchitectLoading(true);

    try {
      const response = await fetch('/api/lab/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: ideaPrompt,
          audience,
          constraint,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setArchitectError(data.error || 'Could not generate architecture blueprint.');
        return;
      }
      setBlueprint(data.blueprint);
    } catch {
      setArchitectError('Network error while contacting the server AI route.');
    } finally {
      setArchitectLoading(false);
    }
  }

  async function handleRunRag(e: React.FormEvent) {
    e.preventDefault();
    setRagError('');
    setRagLoading(true);

    try {
      const response = await fetch('/api/lab/rag-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: ragQuestion,
          corpusId,
          customText: corpusId === 'custom' ? customExcerpt : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setRagError(data.error || 'Could not process document retrieval query.');
        if (Array.isArray(data.chunks)) {
          setRagResult({
            answer: '',
            citationsUsed: [],
            chunks: data.chunks,
            disclaimer: 'Retrieval scores computed locally; live synthesis unavailable.',
          });
        }
        return;
      }
      setRagResult(data as RagQueryResult);
    } catch {
      setRagError('Network error while running document retrieval query.');
    } finally {
      setRagLoading(false);
    }
  }

  return (
    <section id="lab" className="border-b border-white/[0.08] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#9B7BFF]">Yugal&apos;s Lab</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3F2F0] sm:text-4xl">
              Ideas are easy. Making them work is the interesting part.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A8ACB8] sm:text-base">
              Test working server-backed AI tools live or explore my concept blueprints and early
              experiments. Concepts are always labeled honestly and never presented as launched
              commercial software.
            </p>
          </div>

          {/* Segmented Mode Control */}
          <div
            role="tablist"
            aria-label="Yugal's Lab views"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#111319] p-1 sm:inline-flex sm:w-fit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'playground'}
              onClick={() => setActiveTab('playground')}
              className={`min-h-[40px] flex-1 sm:flex-initial rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'playground'
                  ? 'bg-[#9B7BFF] text-[#090A0D]'
                  : 'text-[#9296A3] hover:text-[#F3F2F0]'
              }`}
            >
              AI Playground
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ideas'}
              onClick={() => setActiveTab('ideas')}
              className={`min-h-[40px] flex-1 sm:flex-initial rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'ideas'
                  ? 'bg-[#9B7BFF] text-[#090A0D]'
                  : 'text-[#9296A3] hover:text-[#F3F2F0]'
              }`}
            >
              Ideas &amp; Experiments ({ideas.filter((i) => i.published).length})
            </button>
          </div>
        </div>

        {/* Tab 1: Live Interactive AI Playground */}
        {activeTab === 'playground' && (
          <div className="mt-10 rounded-2xl border border-white/[0.10] bg-[#111319] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#141420] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTool('architect')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTool === 'architect'
                      ? 'bg-white text-[#08080C]'
                      : 'text-[#A9A9BE] hover:text-white'
                  }`}
                >
                  Idea-to-MVP Architect
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool('rag')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTool === 'rag'
                      ? 'bg-white text-[#08080C]'
                      : 'text-[#A9A9BE] hover:text-white'
                  }`}
                >
                  RAG Pipeline Explorer
                </button>
              </div>
              <p className="text-xs text-[#8E8EA4]">
                Server-side LLM execution · Live structured output
              </p>
            </div>

            {activeTool === 'architect' ? (
              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form onSubmit={handleRunArchitect} className="space-y-4 lg:col-span-5">
                  <div>
                    <label
                      htmlFor="lab-idea-input"
                      className="block text-xs font-medium text-[#D6D6E4]"
                    >
                      Describe a startup idea or manual workflow to automate
                    </label>
                    <textarea
                      id="lab-idea-input"
                      rows={4}
                      value={ideaPrompt}
                      onChange={(e) => setIdeaPrompt(e.target.value)}
                      required
                      minLength={15}
                      maxLength={1000}
                      placeholder="Example: An internal tool that parses vendor invoices from PDFs into Google Sheets..."
                      className="mt-2 w-full rounded-xl border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-base sm:text-sm text-white placeholder-[#6F6F86] focus:border-[#7C5CFF] focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SAMPLE_IDEAS.map((sample, idx) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => setIdeaPrompt(sample)}
                          className="text-xs text-[#9898AE] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#C8C0FF]"
                        >
                          Sample {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lab-audience"
                        className="block text-xs font-medium text-[#D6D6E4]"
                      >
                        Target Audience
                      </label>
                      <input
                        id="lab-audience"
                        type="text"
                        value={audience}
                        onChange={(e) => setAudience(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-base sm:text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lab-constraint"
                        className="block text-xs font-medium text-[#D6D6E4]"
                      >
                        Build Priority
                      </label>
                      <input
                        id="lab-constraint"
                        type="text"
                        value={constraint}
                        onChange={(e) => setConstraint(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-base sm:text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  {architectError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                    >
                      {architectError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={architectLoading}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#9B7BFF] px-5 py-2.5 text-sm font-semibold text-[#090A0D] whitespace-nowrap transition-colors hover:bg-[#B298FF] disabled:opacity-60"
                  >
                    {architectLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Generating MVP Blueprint...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>Generate MVP Blueprint</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Architect Output */}
                <div className="rounded-xl border border-white/[0.08] bg-[#08080C] p-5 sm:p-6 lg:col-span-7">
                  {blueprint ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5"
                    >
                      <div className="border-b border-white/[0.08] pb-4">
                        <p className="font-mono text-xs text-[#B9A7FF]">
                          Generated Technical Blueprint
                        </p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-white">
                          {blueprint.projectTitle}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#B6B6C9]">
                          {blueprint.problemFraming}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-[#8E8EA4]">Recommended Stack</p>
                        <p className="mt-1 font-mono text-xs text-[#D6D6E4]">
                          {blueprint.recommendedStack.join(' · ')}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-[#8E8EA4]">
                          AI / Integration Architecture
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[#C4C4D6]">
                          {blueprint.aiArchitecture}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-medium text-[#38BDF8]">Phase 1 MVP Scope</p>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#C4C4D6]">
                            {blueprint.phaseOneMvp.map((item) => (
                              <li key={item}>— {item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#B9A7FF]">
                            Phase 2 Scale &amp; Iteration
                          </p>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#A1A1B5]">
                            {blueprint.phaseTwoScale.map((item) => (
                              <li key={item}>— {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="border-t border-white/[0.08] pt-4">
                        <p className="text-xs font-medium text-[#8E8EA4]">
                          Key Engineering Risks &amp; Guardrails
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#A1A1B5]">
                          {blueprint.keyEngineeringRisks.map((risk) => (
                            <li key={risk}>— {risk}</li>
                          ))}
                        </ul>
                        <p className="mt-3 text-xs text-[#D6D6E4]">
                          <span className="text-[#8E8EA4]">Prototype Scope:</span>{' '}
                          {blueprint.estimatedPrototypeScope}
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex h-full min-h-[280px] flex-col justify-center">
                      <p className="font-mono text-xs text-[#8E8EA4]">
                        AI Idea-to-MVP Architect · Ready
                      </p>
                      <h3 className="mt-2 font-display text-lg font-semibold text-white">
                        Experience how I scope software products before writing code.
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#9898AE]">
                        Enter any business bottleneck or startup idea on the left and click
                        Generate MVP Blueprint. The server runs a schema-constrained Gemini
                        workflow returning a realistic stack, Phase 1 scope, AI pattern, and
                        engineering risks.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Tool B: Document RAG Pipeline Explorer */
              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form onSubmit={handleRunRag} className="space-y-4 lg:col-span-5">
                  <div>
                    <label
                      htmlFor="rag-corpus"
                      className="block text-xs font-medium text-[#D6D6E4]"
                    >
                      Reference Document Corpus
                    </label>
                    <select
                      id="rag-corpus"
                      value={corpusId}
                      onChange={(e) => {
                        const next = e.target.value as
                          | 'medichat_clinical'
                          | 'env_policy'
                          | 'custom';
                        setCorpusId(next);
                        if (next !== 'custom') {
                          setRagQuestion(SAMPLE_RAG_QUESTIONS[next][0]);
                        }
                      }}
                      className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2.5 text-base sm:text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
                    >
                      <option value="medichat_clinical">
                        MediChat — Clinical Document Grounding Brief
                      </option>
                      <option value="env_policy">
                        SIH — Delhi-NCR Environmental Intelligence Brief
                      </option>
                      <option value="custom">Paste Your Own Document Excerpt</option>
                    </select>
                  </div>

                  {corpusId === 'custom' && (
                    <div>
                      <label
                        htmlFor="rag-custom-text"
                        className="block text-xs font-medium text-[#D6D6E4]"
                      >
                        Document Excerpt (minimum 40 characters)
                      </label>
                      <textarea
                        id="rag-custom-text"
                        rows={4}
                        value={customExcerpt}
                        onChange={(e) => setCustomExcerpt(e.target.value)}
                        placeholder="Paste 2-3 paragraphs from any policy doc, handbook, or technical brief..."
                        className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#08080C] px-3.5 py-2 text-base sm:text-sm text-white placeholder-[#6F6F86] focus:border-[#7C5CFF] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="rag-question"
                      className="block text-xs font-medium text-[#D6D6E4]"
                    >
                      Question for Source-Grounded Retrieval
                    </label>
                    <input
                      id="rag-question"
                      type="text"
                      value={ragQuestion}
                      onChange={(e) => setRagQuestion(e.target.value)}
                      required
                      minLength={5}
                      maxLength={400}
                      className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-base sm:text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
                    />
                    {corpusId !== 'custom' && (
                      <div className="mt-2 flex flex-wrap gap-3">
                        {SAMPLE_RAG_QUESTIONS[corpusId].map((q, idx) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setRagQuestion(q)}
                            className="text-xs text-[#9898AE] underline decoration-white/20 underline-offset-4 hover:text-[#C8C0FF]"
                          >
                            Example query {idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {ragError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
                    >
                      {ragError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={ragLoading}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#9B7BFF] px-5 py-2.5 text-sm font-semibold text-[#090A0D] whitespace-nowrap transition-colors hover:bg-[#B298FF] disabled:opacity-60"
                  >
                    {ragLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Retrieving &amp; Synthesizing...</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" aria-hidden="true" />
                        <span>Run Grounded RAG Query</span>
                      </>
                    )}
                  </button>
                </form>

                {/* RAG Retrieval + Citation Output */}
                <div className="rounded-xl border border-white/[0.08] bg-[#08080C] p-5 sm:p-6 lg:col-span-7">
                  {ragResult ? (
                    <div className="space-y-5">
                      {ragResult.answer && (
                        <div className="border-b border-white/[0.08] pb-4">
                          <p className="font-mono text-xs text-[#38BDF8]">
                            Citation-Grounded Answer
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-white sm:text-base">
                            {ragResult.answer}
                          </p>
                          {ragResult.citationsUsed.length > 0 && (
                            <p className="mt-2 font-mono text-xs text-[#B9A7FF]">
                              Citations: {ragResult.citationsUsed.join(' · ')}
                            </p>
                          )}
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-medium text-[#8E8EA4]">
                          Top Retrieved Source Chunks (Transparent Similarity Scores)
                        </p>
                        <div className="mt-3 space-y-3">
                          {ragResult.chunks.map((chunk) => (
                            <div
                              key={chunk.id}
                              className="rounded-lg border border-white/[0.07] bg-[#0E0E16] p-3.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9898AE] tabular-nums">
                                <span>
                                  {chunk.id} · Page {chunk.page} · {chunk.heading}
                                </span>
                                <span className="text-[#38BDF8]">
                                  Match {Math.round(chunk.score * 100)}%
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#C4C4D6]">
                                {chunk.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-[#8E8EA4]">{ragResult.disclaimer}</p>
                    </div>
                  ) : (
                    <div className="flex h-full min-h-[280px] flex-col justify-center">
                      <p className="font-mono text-xs text-[#8E8EA4]">
                        Chunk → Score → Retrieve → Grounded Answer
                      </p>
                      <h3 className="mt-2 font-display text-lg font-semibold text-white">
                        Inspect source-grounded retrieval with zero black-box guesswork.
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#9898AE]">
                        Inspired by MediChat, this interactive explorer chunks the reference text,
                        ranks the highest-relevance passages transparently, and constrains LLM
                        synthesis strictly to the retrieved context with inline citations.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Ideas & Experiments Directory */}
        {activeTab === 'ideas' && (
          <div className="mt-10">
            {/* Interactive Category Filter Buttons */}
            <div
              role="group"
              aria-label="Filter experiments by category"
              className="flex flex-wrap items-center gap-2"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#7C5CFF] bg-[#7C5CFF]/15 text-white'
                        : 'border-white/10 bg-[#0D0D15] text-[#A1A1B5] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {visibleIdeas.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0D0D15] p-10 text-center">
                <p className="text-sm text-[#A1A1B5]">
                  No published experiments in &ldquo;{selectedCategory}&rdquo; right now.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {visibleIdeas.map((idea) => {
                  const safeLink = sanitizeExternalUrl(idea.prototypeUrl);
                  return (
                    <article
                      key={idea.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0D0D15] p-6"
                    >
                      <div>
                        <p className="font-mono text-xs text-[#9898AE]">
                          <span>{idea.category}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span className="text-[#38BDF8]">{idea.stage}</span>
                        </p>
                        <h3 className="mt-3 font-display text-lg font-semibold text-white">
                          {idea.title}
                        </h3>

                        <div className="mt-4 space-y-3 text-xs leading-relaxed">
                          <div>
                            <p className="font-medium text-[#8E8EA4]">Problem</p>
                            <p className="mt-0.5 text-[#C4C4D6]">{idea.problem}</p>
                          </div>
                          <div>
                            <p className="font-medium text-[#8E8EA4]">Proposed Solution</p>
                            <p className="mt-0.5 text-[#C4C4D6]">{idea.solution}</p>
                          </div>
                          <div>
                            <p className="font-medium text-[#8E8EA4]">Intended Users</p>
                            <p className="mt-0.5 text-[#A1A1B5]">{idea.intendedUsers}</p>
                          </div>
                          <div>
                            <p className="font-medium text-[#8E8EA4]">Key Capabilities</p>
                            <ul className="mt-1 space-y-1 text-[#A9A9BE]">
                              {idea.keyFeatures.map((feat) => (
                                <li key={feat}>— {feat}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-white/[0.07] pt-4">
                        <p className="font-mono text-[11px] leading-relaxed text-[#8E8EA4]">
                          Approach: {idea.engineeringApproach}
                        </p>
                        {safeLink && (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B9A7FF] hover:text-white"
                          >
                            <span>Inspect Prototype</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

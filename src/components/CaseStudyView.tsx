import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, ShieldAlert } from 'lucide-react';
import { PROJECTS } from '../content/portfolioData';
import type { ProjectCaseStudy } from '../types/portfolio';

interface CaseStudyViewProps {
  project: ProjectCaseStudy;
  onBack: () => void;
  onSelectProject: (slug: string) => void;
  onStartProject: (presetType?: string) => void;
}

export function CaseStudyView({
  project,
  onBack,
  onSelectProject,
  onStartProject,
}: CaseStudyViewProps) {
  const [activeNodeId, setActiveNodeId] = useState(project.architectureNodes[0]?.id ?? '');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveNodeId(project.architectureNodes[0]?.id ?? '');
    setImgError(false);
  }, [project.slug, project.architectureNodes]);

  const activeNode =
    project.architectureNodes.find((n) => n.id === activeNodeId) ??
    project.architectureNodes[0];

  const relatedProjects = PROJECTS.filter((p) => project.relatedSlugs.includes(p.slug));

  return (
    <article className="mx-auto max-w-[1080px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      {/* Top Breadcrumb Navigation */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(30,4%,58%)] transition-colors hover:text-[hsl(8,92%,62%)]"
      >
        <ArrowLeft className="h-4 w-4 text-[hsl(8,92%,62%)]" aria-hidden="true" />
        <span>Back to Selected Work</span>
      </button>

      {/* Project Overview Header */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 border-b border-[hsl(0,0%,16%)] pb-12"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[hsl(30,4%,58%)]">
          <span className="editorial-label">Case Study {project.number}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{project.year}</span>
          <span aria-hidden="true">·</span>
          <span>{project.problemCategory}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[hsl(30,12%,94%)]">{project.status}</span>
        </div>

        <h1 className="mt-5 font-display text-[clamp(30px,4.5vw,58px)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[hsl(30,12%,94%)]">
          {project.title}
        </h1>

        {project.achievement && (
          <p className="mt-3 text-base font-medium text-[hsl(8,92%,62%)]">{project.achievement}</p>
        )}

        <p className="mt-5 max-w-3xl text-base font-light leading-[1.7] text-[hsl(30,12%,94%)]/80 sm:text-[18px]">
          {project.overview}
        </p>

        {/* Source Code & Action Bar */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {project.repos.map((repo) => (
            <a
              key={repo.url}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[hsl(8,92%,62%)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[hsl(0,0%,6%)] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>{repo.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
          <button
            type="button"
            onClick={() => onStartProject('Start a Project')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[hsl(0,0%,16%)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[hsl(30,12%,94%)] whitespace-nowrap shrink-0 transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(8,92%,62%)]"
          >
            <span>Discuss Similar Build</span>
          </button>
        </div>

        {project.liveDemoNote && (
          <p className="mt-4 text-xs text-[hsl(30,4%,58%)]">{project.liveDemoNote}</p>
        )}
      </motion.header>

      {/* Visual Preview Banner */}
      <figure className="mt-10 overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)]">
        {!imgError ? (
          <img
            src={project.thumbnail}
            alt={project.thumbnailAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="aspect-[16/9] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center bg-[hsl(0,0%,9%)]">
            <span className="font-display text-xl text-[hsl(8,92%,62%)]">{project.title}</span>
          </div>
        )}
        <figcaption className="border-t border-[hsl(0,0%,16%)] px-5 py-3.5 font-mono text-xs text-[hsl(30,4%,58%)]">
          Stack · {project.technologies.join(' · ')}
        </figcaption>
      </figure>

      {/* Transparency / Medical Notice if present */}
      {project.transparencyNote && (
        <div
          role="note"
          className="mt-8 flex items-start gap-3.5 border border-[hsl(8,92%,62%)]/30 bg-[hsl(0,0%,9%)] p-5 text-sm leading-relaxed text-[hsl(30,12%,94%)]/90"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[hsl(8,92%,62%)]" aria-hidden="true" />
          <p>{project.transparencyNote}</p>
        </div>
      )}

      {/* Problem, Why It Exists, Target Users */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[hsl(0,0%,16%)] pb-14 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            01. The Problem
          </h2>
          <p className="mt-3 text-base font-light leading-[1.7] text-[hsl(30,4%,58%)]">
            {project.problem}
          </p>

          <h2 className="mt-8 font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            02. Why This Product Exists
          </h2>
          <p className="mt-3 text-base font-light leading-[1.7] text-[hsl(30,4%,58%)]">
            {project.whyItExists}
          </p>
        </div>

        <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-6">
          <h2 className="font-display text-lg font-semibold text-[hsl(30,12%,94%)]">
            03. Target Users
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/80">
            {project.targetUsers.map((user) => (
              <li key={user} className="flex gap-2.5">
                <span aria-hidden="true" className="text-[hsl(8,92%,62%)]">
                  —
                </span>
                <span>{user}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-7 font-display text-lg font-semibold text-[hsl(30,12%,94%)]">
            04. Product Objectives
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/80">
            {project.objectives.map((obj) => (
              <li key={obj} className="flex gap-2.5">
                <span aria-hidden="true" className="text-[hsl(8,92%,62%)]">
                  —
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Role & Core Functionality */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[hsl(0,0%,16%)] pb-14 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            05. My Role &amp; Engineering Contribution
          </h2>
          <ul className="mt-4 space-y-3 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/80">
            {project.roleAndContribution.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="font-mono text-xs text-[hsl(8,92%,62%)]">
                  +
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            06. Core Functionality
          </h2>
          <ul className="mt-4 space-y-3 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/80">
            {project.coreFunctionality.map((feat) => (
              <li key={feat} className="flex gap-3">
                <span aria-hidden="true" className="font-mono text-xs text-[hsl(8,92%,62%)]">
                  +
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Technical Architecture Diagram */}
      <section className="mt-14 border-b border-[hsl(0,0%,16%)] pb-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[hsl(30,12%,94%)]">
              07. Interactive Technical Architecture
            </h2>
            <p className="mt-2 max-w-2xl text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
              {project.architectureSummary}
            </p>
          </div>
          <p className="editorial-label">Select a stage</p>
        </div>

        <div
          role="tablist"
          aria-label="Architecture pipeline stages"
          className="mt-7 flex flex-wrap items-center gap-2"
        >
          {project.architectureNodes.map((node, index) => {
            const isActive = node.id === activeNode?.id;
            return (
              <div key={node.id} className="flex items-center gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveNodeId(node.id)}
                  className={`min-h-[46px] border px-4 py-2 text-left transition-colors duration-150 ${
                    isActive
                      ? 'border-[hsl(8,92%,62%)] bg-[hsl(8,92%,62%)] text-[hsl(0,0%,6%)]'
                      : 'border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] text-[hsl(30,12%,94%)] hover:border-[hsl(8,92%,62%)]'
                  }`}
                >
                  <span
                    className={`block font-mono text-[10px] uppercase tracking-[0.16em] ${
                      isActive ? 'text-[hsl(0,0%,6%)]/75' : 'text-[hsl(30,4%,58%)]'
                    }`}
                  >
                    {node.layer}
                  </span>
                  <span className="block text-xs font-semibold whitespace-nowrap">
                    {node.label}
                  </span>
                </button>
                {index < project.architectureNodes.length - 1 && (
                  <ArrowRight
                    className="hidden h-4 w-4 shrink-0 text-[hsl(30,4%,58%)]/50 sm:block"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        {activeNode && (
          <div
            role="tabpanel"
            className="mt-5 border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-6"
          >
            <p className="editorial-label">
              {activeNode.layer} · {activeNode.label}
            </p>
            <p className="mt-3 text-base font-light leading-[1.7] text-[hsl(30,12%,94%)]/90">
              {activeNode.detail}
            </p>
          </div>
        )}

        {project.gallery && project.gallery.length > 0 && (
          <div className="mt-10">
            <p className="editorial-label">Visual Systems &amp; Concept Plates</p>
            <div
              className={`mt-5 grid grid-cols-1 gap-6 ${
                project.gallery.length > 1 ? 'md:grid-cols-2' : ''
              }`}
            >
              {project.gallery.map((plate) => (
                <figure
                  key={plate.src}
                  className="overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)]"
                >
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <figcaption className="border-t border-[hsl(0,0%,16%)] px-4 py-3 text-xs font-light leading-relaxed text-[hsl(30,4%,58%)]">
                    {plate.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Technology Decisions & AI Safeguards */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[hsl(0,0%,16%)] pb-14 lg:grid-cols-12">
        <div className={project.aiIntegration ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            08. Technology Decisions
          </h2>
          <div className="mt-5 space-y-5">
            {project.technologyDecisions.map((item) => (
              <div
                key={item.choice}
                className="border-b border-[hsl(0,0%,16%)] pb-4 last:border-b-0 last:pb-0"
              >
                <h3 className="text-sm font-medium text-[hsl(30,12%,94%)]">{item.choice}</h3>
                <p className="mt-1.5 text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
                  {item.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>

        {project.aiIntegration && (
          <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-[hsl(30,12%,94%)]">
              09. AI Integration &amp; Safeguards
            </h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/85">
              {project.aiIntegration.summary}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs font-light leading-relaxed text-[hsl(30,4%,58%)]">
              {project.aiIntegration.safeguards.map((guard) => (
                <li key={guard} className="flex gap-2">
                  <span aria-hidden="true" className="text-[hsl(8,92%,62%)]">
                    —
                  </span>
                  <span>{guard}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Process & Challenges */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[hsl(0,0%,16%)] pb-14 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            10. Development Process
          </h2>
          <ol className="mt-4 space-y-3 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/80">
            {project.developmentProcess.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="font-mono text-xs text-[hsl(8,92%,62%)] tabular-nums">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            11. Engineering Challenges &amp; Solutions
          </h2>
          <div className="mt-4 space-y-5">
            {project.challenges.map((entry) => (
              <div
                key={entry.challenge}
                className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-5"
              >
                <p className="editorial-label">Challenge</p>
                <p className="mt-1.5 text-sm font-medium text-[hsl(30,12%,94%)]">
                  {entry.challenge}
                </p>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.2em] text-[hsl(30,4%,58%)]">
                  Engineering Solution
                </p>
                <p className="mt-1 text-sm font-light text-[hsl(30,12%,94%)]/80">
                  {entry.solution}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Walkthrough */}
      <section className="mt-14 border-b border-[hsl(0,0%,16%)] pb-14">
        <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
          12. Product Walkthrough
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {project.walkthrough.map((w) => (
            <div key={w.step} className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-5">
              <p className="font-mono text-xs text-[hsl(8,92%,62%)] tabular-nums">Step {w.step}</p>
              <h3 className="mt-2 font-display text-base font-semibold text-[hsl(30,12%,94%)]">
                {w.title}
              </h3>
              <p className="mt-2 text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
                {w.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Results & Future Roadmap */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[hsl(0,0%,16%)] pb-14 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            13. Results &amp; Verified Achievements
          </h2>
          <ul className="mt-4 space-y-3 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/85">
            {project.resultsAndAchievements.map((res) => (
              <li key={res} className="flex gap-2.5">
                <span aria-hidden="true" className="text-[hsl(8,92%,62%)]">
                  —
                </span>
                <span>{res}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-7 font-display text-base font-semibold text-[hsl(30,12%,94%)]">
            Current Implementation Status
          </h3>
          <p className="mt-2 text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
            <span className="font-medium text-[hsl(30,12%,94%)]">{project.status}:</span>{' '}
            {project.currentStatusDetail}
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            14. Proposed Future Roadmap
          </h2>
          <p className="mt-2 text-xs text-[hsl(30,4%,58%)]">
            Clearly separated from currently implemented repository functionality.
          </p>
          <ul className="mt-4 space-y-3 text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
            {project.futureRoadmap.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="text-[hsl(8,92%,62%)]">
                  →
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related Case Studies */}
      <section className="mt-14">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
            Related Case Studies
          </h2>
          <button
            type="button"
            onClick={onBack}
            className="editorial-label hover:underline"
          >
            View all four
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {relatedProjects.map((rel) => (
            <button
              key={rel.slug}
              type="button"
              onClick={() => onSelectProject(rel.slug)}
              className="group flex flex-col items-start overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] text-left transition-colors hover:border-[hsl(8,92%,62%)]"
            >
              <div className="w-full overflow-hidden border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)]">
                <img
                  src={rel.thumbnail}
                  alt={rel.thumbnailAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6">
                <span className="font-mono text-xs text-[hsl(8,92%,62%)] tabular-nums">
                  {rel.number} · {rel.year} · {rel.status}
                </span>
                <span className="mt-2 block font-display text-lg font-semibold text-[hsl(30,12%,94%)] group-hover:text-white">
                  {rel.title}
                </span>
                <span className="mt-2 block text-xs font-light leading-relaxed text-[hsl(30,4%,58%)]">
                  {rel.valueProposition}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}

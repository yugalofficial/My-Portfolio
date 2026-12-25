import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../content/portfolioData';
import type { ProjectCaseStudy } from '../types/portfolio';

interface SelectedWorkProps {
  onOpenCaseStudy: (slug: string) => void;
}

function EditorialProjectCard({
  project,
  index,
  onOpenCaseStudy,
}: {
  project: ProjectCaseStudy;
  index: number;
  onOpenCaseStudy: (slug: string) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      <button
        type="button"
        data-cursor="view"
        onClick={() => onOpenCaseStudy(project.slug)}
        aria-label={`Open case study for ${project.title}`}
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-[hsl(8,92%,62%)]"
      >
        {/* Clean Editorial 16:9 Showcase Frame (scale 1 -> 1.04 over 0.9s on hover) */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)]">
          {!imgError ? (
            <img
              src={project.thumbnail}
              alt={project.thumbnailAlt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[hsl(0,0%,9%)] p-8">
              <span className="font-display text-xl font-semibold text-[hsl(8,92%,62%)]">
                {project.shortTitle}
              </span>
            </div>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 border border-white/10 bg-[hsl(0,0%,6%)]/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[hsl(30,12%,94%)] backdrop-blur-sm tabular-nums"
          >
            {project.number}
          </span>
        </div>

        {/* Unboxed Metadata + Title + Concrete Outcome */}
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[hsl(8,92%,62%)]">
            {project.achievement || project.problemCategory}
          </p>
          <span className="font-mono text-xs text-[hsl(30,4%,58%)] tabular-nums">
            {project.year}
          </span>
        </div>

        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[hsl(30,12%,94%)] transition-colors group-hover:text-white sm:text-[26px]">
          {project.title}
        </h3>

        <p className="mt-2 text-base font-light leading-[1.65] text-[hsl(30,4%,58%)]">
          {project.valueProposition}
        </p>
      </button>

      {/* Quiet Verified Repository Links */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[hsl(0,0%,16%)] pt-3.5 text-xs text-[hsl(30,4%,58%)]">
        <button
          type="button"
          onClick={() => onOpenCaseStudy(project.slug)}
          className="font-medium text-[hsl(30,12%,94%)] underline decoration-[hsl(8,92%,62%)]/60 underline-offset-4 transition-colors hover:text-[hsl(8,92%,62%)]"
        >
          Read case study
        </button>
        {project.repos.map((repo) => (
          <a
            key={repo.url}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            <span>{project.repos.length > 1 ? repo.label : 'GitHub Repo'}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[hsl(8,92%,62%)]" aria-hidden="true" />
          </a>
        ))}
      </div>
    </motion.article>
  );
}

export function SelectedWork({ onOpenCaseStudy }: SelectedWorkProps) {
  return (
    <section
      id="work"
      className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="editorial-label">Selected Work</p>
        <h2 className="mt-4 font-display text-[clamp(30px,4vw,60px)] font-semibold leading-[1.06] tracking-[-0.02em] text-[hsl(30,12%,94%)]">
          Recent <em className="font-display italic text-[hsl(8,92%,62%)]">builds</em>.
        </h2>

        {/* 2-Column Editorial Project Grid (1 column on mobile, 2 on tablet & desktop) */}
        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:gap-x-14">
          {PROJECTS.map((project, index) => (
            <EditorialProjectCard
              key={project.slug}
              project={project}
              index={index}
              onOpenCaseStudy={onOpenCaseStudy}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

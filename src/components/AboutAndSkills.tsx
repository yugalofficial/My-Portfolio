import { useState } from 'react';
import { ArrowDownToLine, Github } from 'lucide-react';
import {
  EDUCATION_LIST,
  EXPERIENCE_TIMELINE,
  PROFILE,
} from '../content/portfolioData';

interface AboutAndSkillsProps {
  onOpenGithubReadme?: () => void;
}

export function AboutAndSkills({ onOpenGithubReadme }: AboutAndSkillsProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="editorial-label">Bio</p>
        <h2 className="mt-4 font-display text-[clamp(30px,4vw,60px)] font-semibold leading-[1.06] tracking-[-0.02em] text-[hsl(30,12%,94%)]">
          About Yugal.
        </h2>

        {/* Section 10: Two-Column Editorial Bio (Portrait left, 3 crisp paragraphs + resume link right) */}
        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-3">
              {!imgError ? (
                <img
                  src={PROFILE.bioPortrait}
                  alt="Editorial documentary portrait of Yugal in a modern studio"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="aspect-[3/4] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[3/4] w-full items-center justify-center bg-[hsl(0,0%,9%)]">
                  <span className="font-display text-2xl font-bold text-[hsl(8,92%,62%)]">
                    Yugal
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="space-y-6 text-base font-light leading-[1.75] text-[hsl(30,12%,94%)]/85 sm:text-[18px]">
              <p>
                I am a Computer Science graduate from the University of Delhi building practical
                AI software—combining Large Language Models, Retrieval-Augmented Generation (RAG),
                FastAPI backends, and modern React interfaces to solve grounded real-world
                problems.
              </p>
              <p>
                Across hackathons and applied builds—from reaching the Smart India Hackathon Grand
                Finale with an environmental intelligence platform to engineering citation-grounded
                medical retrieval in MediChat and securing 3rd position with Campus Connect—my
                focus has stayed consistent: clear architecture, honest scope, and working software
                over slideware.
              </p>
              <p>
                Beyond code, 200+ hours of hands-on cybersecurity training with C-DAC (Cyber Gyan),
                serving as Secretary of WEBSTERS (Shivaji College CS Society), and driving 110+
                verified enrollments as a Physics Wallah Campus Ambassador shaped how I think about
                security, users, and real-world outcomes. I am based in New Delhi, open to remote
                work worldwide, and answer my own email.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[hsl(0,0%,16%)] pt-7">
              <a
                href={PROFILE.resumeUrl}
                download={PROFILE.resumeFilename}
                className="group inline-flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-[hsl(30,12%,94%)] underline decoration-[hsl(8,92%,62%)] underline-offset-8 transition-colors hover:text-[hsl(8,92%,62%)]"
              >
                <ArrowDownToLine className="h-4 w-4 text-[hsl(8,92%,62%)]" aria-hidden="true" />
                <span>Download full resume &amp; credentials (PDF)</span>
              </a>

              {onOpenGithubReadme && (
                <button
                  type="button"
                  onClick={onOpenGithubReadme}
                  className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[hsl(30,12%,94%)] underline decoration-[hsl(0,0%,32%)] underline-offset-8 transition-colors hover:text-[hsl(8,92%,62%)] hover:decoration-[hsl(8,92%,62%)]"
                >
                  <Github className="h-4 w-4 text-[hsl(8,92%,62%)]" aria-hidden="true" />
                  <span>Enhanced GitHub README</span>
                </button>
              )}
            </div>

            {/* Quiet Verified Experience & Education Timeline */}
            <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[hsl(0,0%,16%)] pt-10 sm:grid-cols-2">
              <div>
                <p className="editorial-label">Experience &amp; Leadership</p>
                <ul className="mt-5 space-y-5">
                  {EXPERIENCE_TIMELINE.map((exp) => (
                    <li key={`${exp.organization}-${exp.role}`}>
                      <p className="font-mono text-[11px] text-[hsl(30,4%,58%)] tabular-nums">
                        {exp.period}
                      </p>
                      <p className="mt-1 font-display text-base font-semibold text-[hsl(30,12%,94%)]">
                        {exp.role}
                      </p>
                      <p className="text-sm font-light text-[hsl(30,4%,58%)]">
                        {exp.organization}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="editorial-label">Education</p>
                <ul className="mt-5 space-y-5">
                  {EDUCATION_LIST.map((edu) => (
                    <li key={edu.degree}>
                      <p className="font-mono text-[11px] text-[hsl(30,4%,58%)] tabular-nums">
                        {edu.period} · {edu.score}
                      </p>
                      <p className="mt-1 font-display text-base font-semibold text-[hsl(30,12%,94%)]">
                        {edu.degree}
                      </p>
                      <p className="text-sm font-light text-[hsl(30,4%,58%)]">
                        {edu.institution}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

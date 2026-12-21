import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Github,
  X,
} from 'lucide-react';
import readmeMarkdown from '../../GITHUB_PROFILE_README.md?raw';
import { resolvePublicAsset } from '../config/backendConfig';
import {
  CERTIFICATIONS,
  IMPACT_NUMBERS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../content/portfolioData';

interface GitHubProfileReadmeModalProps {
  open: boolean;
  onClose: () => void;
}

const ANIMATED_HEADER_SVG =
  'https://capsule-render.vercel.app/api?type=waving&color=0:0f0f0f,55:1c1210,100:f75c46&height=210&section=header&text=YUGAL&fontSize=76&fontColor=f3efeb&animation=fadeIn&fontAlignY=38&desc=AI%20Software%20Engineer%20%C2%B7%20Product%20Builder%20%C2%B7%20Full-Stack%20Developer&descAlignY=64&descSize=16&descColor=f75c46';

const ANIMATED_TYPING_SVG =
  'https://readme-typing-svg.demolab.com?font=Inter&weight=500&size=19&duration=3200&pause=900&color=F75C46&center=true&vCenter=true&width=760&height=44&lines=Engineering+RAG+Systems+%26+Grounded+LLM+Workflows;Smart+India+Hackathon+Grand+Finalist;B.Sc.+Computer+Science+%40+University+of+Delhi;Turning+Ideas+into+Fast%2C+Production-Ready+AI+Software;Open+to+Remote+AI+Engineering+%26+Product+Roles+(US%2FUK%2FIN)';

const ANIMATED_FOOTER_SVG =
  'https://capsule-render.vercel.app/api?type=waving&color=0:f75c46,45:1c1210,100:0f0f0f&height=115&section=footer';

export function GitHubProfileReadmeModal({
  open,
  onClose,
}: GitHubProfileReadmeModalProps) {
  const [tab, setTab] = useState<'preview' | 'markdown'>('preview');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(readmeMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = readmeMarkdown;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([readmeMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const staticReadmeUrl = resolvePublicAsset('GITHUB_PROFILE_README.md');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="github-readme-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[hsl(0,0%,16%)] px-5 py-5 sm:px-7">
              <div>
                <p className="editorial-label flex items-center gap-2">
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub Profile · YugalOfficial</span>
                </p>
                <h2
                  id="github-readme-modal-title"
                  className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[hsl(30,12%,94%)] sm:text-3xl"
                >
                  Enhanced GitHub README
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close GitHub README preview"
                onClick={onClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[hsl(0,0%,16%)] text-[hsl(30,4%,58%)] transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(30,12%,94%)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-5 py-3 sm:px-7">
              <div className="flex items-center gap-1" role="tablist" aria-label="README view mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'preview'}
                  onClick={() => setTab('preview')}
                  className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    tab === 'preview'
                      ? 'border-[hsl(8,92%,62%)] bg-[hsl(8,92%,62%)]/12 text-[hsl(30,12%,94%)]'
                      : 'border-[hsl(0,0%,16%)] text-[hsl(30,4%,58%)] hover:text-[hsl(30,12%,94%)]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'markdown'}
                  onClick={() => setTab('markdown')}
                  className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    tab === 'markdown'
                      ? 'border-[hsl(8,92%,62%)] bg-[hsl(8,92%,62%)]/12 text-[hsl(30,12%,94%)]'
                      : 'border-[hsl(0,0%,16%)] text-[hsl(30,4%,58%)] hover:text-[hsl(30,12%,94%)]'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Markdown</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[hsl(8,92%,62%)] px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[hsl(0,0%,6%)] transition-opacity hover:opacity-90"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy README</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex min-h-[38px] items-center gap-2 border border-[hsl(0,0%,16%)] px-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[hsl(30,12%,94%)] transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(8,92%,62%)]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[hsl(0,0%,16%)] px-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[hsl(30,4%,58%)] transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(30,12%,94%)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {tab === 'preview' ? (
                <div className="space-y-8">
                  {/* Animated Header Preview */}
                  <div className="overflow-hidden border border-[hsl(0,0%,16%)] bg-[#0f0f0f]">
                    <img
                      src={ANIMATED_HEADER_SVG}
                      alt="Animated Yugal GitHub profile header wave"
                      className="block w-full"
                    />
                    <div className="flex flex-col items-center gap-4 px-4 pb-6 pt-2 text-center">
                      <img
                        src={ANIMATED_TYPING_SVG}
                        alt="Animated role typing headline"
                        className="max-w-full"
                      />
                      <div className="flex flex-wrap justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em]">
                        <span className="bg-[hsl(8,92%,62%)] px-3 py-1.5 text-[hsl(0,0%,6%)]">
                          Live Portfolio
                        </span>
                        <span className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3 py-1.5 text-[hsl(30,12%,94%)]">
                          LinkedIn
                        </span>
                        <span className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3 py-1.5 text-[hsl(30,12%,94%)]">
                          Email Me
                        </span>
                        <span className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3 py-1.5 text-[hsl(30,12%,94%)]">
                          Resume PDF
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Setup Callout */}
                  <div className="border-l-2 border-[hsl(8,92%,62%)] bg-[hsl(0,0%,9%)] px-5 py-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(8,92%,62%)]">
                      2-Minute GitHub Setup
                    </p>
                    <p className="mt-1.5 text-sm font-light leading-relaxed text-[hsl(30,12%,94%)]/85">
                      Create a public repository named{' '}
                      <strong className="font-medium text-[hsl(30,12%,94%)]">
                        YugalOfficial/YugalOfficial
                      </strong>{' '}
                      with a README file, then paste or upload{' '}
                      <a
                        href={staticReadmeUrl}
                        download="README.md"
                        className="text-[hsl(8,92%,62%)] underline underline-offset-4"
                      >
                        GITHUB_PROFILE_README.md
                      </a>{' '}
                      as its <code className="font-mono text-xs text-[hsl(30,12%,94%)]">README.md</code>.
                    </p>
                  </div>

                  {/* Featured Builds Table Preview */}
                  <div>
                    <p className="editorial-label">02 · Featured Engineering Builds</p>
                    <div className="mt-4 overflow-x-auto border border-[hsl(0,0%,16%)]">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] text-[11px] font-medium uppercase tracking-[0.18em] text-[hsl(30,4%,58%)]">
                          <tr>
                            <th className="px-4 py-3">Project</th>
                            <th className="px-4 py-3">Highlight</th>
                            <th className="px-4 py-3">Repository</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[hsl(0,0%,16%)] text-[hsl(30,12%,94%)]/85">
                          {PROJECTS.map((project) => (
                            <tr key={project.slug}>
                              <td className="px-4 py-3 font-medium text-[hsl(30,12%,94%)]">
                                {project.shortTitle}
                              </td>
                              <td className="px-4 py-3 font-light text-[hsl(30,4%,58%)]">
                                {project.achievement}
                              </td>
                              <td className="px-4 py-3">
                                <a
                                  href={project.repos[0]?.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-xs text-[hsl(8,92%,62%)] hover:underline"
                                >
                                  <span>{project.repos[0]?.label ?? 'GitHub'}</span>
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Stack & Metrics Snapshot */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-5">
                      <p className="editorial-label">03 · Core Tech Stack</p>
                      <div className="mt-4 space-y-3 text-xs font-light leading-relaxed text-[hsl(30,12%,94%)]/85">
                        {SKILL_GROUPS.slice(0, 4).map((group) => (
                          <div key={group.category}>
                            <span className="font-mono text-[11px] text-[hsl(8,92%,62%)]">
                              {group.category}:
                            </span>{' '}
                            <span>{group.items.join(' · ')}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-5">
                      <p className="editorial-label">04 · Verified Highlights</p>
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        {IMPACT_NUMBERS.map((metric) => (
                          <div key={metric.label}>
                            <p className="font-display text-2xl font-bold text-[hsl(30,12%,94%)]">
                              {metric.value}
                            </p>
                            <p className="mt-1 text-xs font-light text-[hsl(30,4%,58%)]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-4 border-t border-[hsl(0,0%,16%)] pt-3 text-xs font-light text-[hsl(30,4%,58%)]">
                        Includes collapsible section for all {CERTIFICATIONS.length} verified certifications.
                      </p>
                    </div>
                  </div>

                  {/* Animated Footer Preview */}
                  <div className="overflow-hidden border border-[hsl(0,0%,16%)] bg-[#0f0f0f]">
                    <img
                      src={ANIMATED_FOOTER_SVG}
                      alt="Animated footer wave for GitHub profile"
                      className="block w-full"
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)]">
                  <div className="flex items-center justify-between border-b border-[hsl(0,0%,16%)] px-4 py-2.5">
                    <span className="font-mono text-[11px] text-[hsl(30,4%,58%)]">
                      GITHUB_PROFILE_README.md
                    </span>
                    <span className="font-mono text-[11px] text-[hsl(8,92%,62%)]">
                      {readmeMarkdown.split('\n').length} lines
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[hsl(30,12%,94%)]/90">
                    <code>{readmeMarkdown}</code>
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

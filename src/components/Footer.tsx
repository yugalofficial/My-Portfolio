import { PROFILE } from '../content/portfolioData';

interface FooterProps {
  onOpenAdmin: () => void;
  onOpenGithubReadme: () => void;
  onNavigateHome: (sectionId?: string) => void;
}

/**
 * Section 12 — Pure near-black single-row editorial footer.
 */
export function Footer({ onOpenAdmin, onOpenGithubReadme, onNavigateHome }: FooterProps) {
  return (
    <footer className="border-t border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-10">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-5 sm:px-8 md:flex-row md:items-center lg:px-10">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome('top');
          }}
          className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-[hsl(30,12%,94%)] transition-colors hover:text-[hsl(8,92%,62%)]"
        >
          YUGAL
        </a>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-xs font-light text-[hsl(30,4%,58%)]">
          <a
            href={`mailto:${PROFILE.email}`}
            className="transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            {PROFILE.email}
          </a>
          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeFilename}
            className="transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            Resume
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={onOpenGithubReadme}
            className="transition-colors hover:text-[hsl(8,92%,62%)]"
          >
            GitHub README
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="transition-colors hover:text-[hsl(30,12%,94%)]"
          >
            Admin
          </button>
          <span className="text-[hsl(30,4%,58%)]/75">© 2026</span>
        </div>
      </div>
    </footer>
  );
}

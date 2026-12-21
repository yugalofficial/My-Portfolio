import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useState } from 'react';
import { CoralCursor } from './components/CoralCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LogoMarquee } from './components/LogoMarquee';
import { WhatIDoSection } from './components/WhatIDoSection';
import { SystemsRowsSection } from './components/SystemsRowsSection';
import { SelectedWork } from './components/SelectedWork';
import { CredentialsAndNumbers } from './components/CredentialsAndNumbers';
import { AboutAndSkills } from './components/AboutAndSkills';
import { ContactSection } from './components/ContactSection';
import { CaseStudyView } from './components/CaseStudyView';
import { AdminConsole } from './components/AdminConsole';
import { Footer } from './components/Footer';
import { GitHubProfileReadmeModal } from './components/GitHubProfileReadmeModal';
import { PROFILE, PROJECTS } from './content/portfolioData';

type RouteState =
  | { view: 'home' }
  | { view: 'case-study'; slug: string }
  | { view: 'admin' };

class PortfolioErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Prevents white blank screens in production deployments
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[hsl(0,0%,6%)] px-6 text-center text-[hsl(30,12%,94%)]">
          <p className="editorial-label">YUGAL · AI SOFTWARE ENGINEER</p>
          <h1 className="mt-4 font-display text-3xl font-bold">Something interrupted the view.</h1>
          <p className="mt-3 max-w-md text-sm font-light text-[hsl(30,4%,58%)]">
            Reload the page or reach out directly at{' '}
            <a href={`mailto:${PROFILE.email}`} className="text-[hsl(8,92%,62%)] underline">
              {PROFILE.email}
            </a>
            .
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-[hsl(8,92%,62%)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(0,0%,6%)]"
          >
            Reload Portfolio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (cleaned === 'admin') {
    return { view: 'admin' };
  }
  if (cleaned.startsWith('work/')) {
    const slug = cleaned.slice('work/'.length);
    if (PROJECTS.some((p) => p.slug === slug)) {
      return { view: 'case-study', slug };
    }
  }
  return { view: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));
  const [presetInquiryType, setPresetInquiryType] = useState<string | undefined>(undefined);
  const [githubReadmeOpen, setGithubReadmeOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route.view === 'case-study') {
      const proj = PROJECTS.find((p) => p.slug === route.slug);
      document.title = proj
        ? `${proj.shortTitle} Case Study — Yugal`
        : 'Case Study — Yugal';
    } else if (route.view === 'admin') {
      document.title = 'Admin Inbox — Yugal';
    } else {
      document.title = 'Yugal — AI Engineer, Product Builder & Full-Stack Developer';
    }
  }, [route]);

  const navigateHome = useCallback((sectionId?: string) => {
    setRoute({ view: 'home' });
    if (sectionId && sectionId !== 'top') {
      window.history.replaceState(null, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.history.replaceState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openCaseStudy = useCallback((slug: string) => {
    setRoute({ view: 'case-study', slug });
    window.history.pushState(null, '', `#work/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAdmin = useCallback(() => {
    setRoute({ view: 'admin' });
    window.history.pushState(null, '', '#admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpToContact = useCallback(
    (inquiryType?: string) => {
      if (inquiryType) {
        setPresetInquiryType(inquiryType);
      }
      navigateHome('contact');
    },
    [navigateHome]
  );

  const activeProject =
    route.view === 'case-study'
      ? PROJECTS.find((p) => p.slug === route.slug) ?? PROJECTS[0]
      : null;

  return (
    <PortfolioErrorBoundary>
      <div className="min-h-screen overflow-x-clip bg-[hsl(0,0%,6%)] text-[hsl(30,12%,94%)]">
        <CoralCursor />
        <Navbar activeView={route.view} onNavigateHome={navigateHome} />

        <main>
          {route.view === 'home' && (
            <>
              <HeroSection />
              <LogoMarquee />
              <WhatIDoSection onNavigateSection={navigateHome} />
              <SystemsRowsSection onOpenCaseStudy={openCaseStudy} />
              <SelectedWork onOpenCaseStudy={openCaseStudy} />
              <CredentialsAndNumbers />
              <AboutAndSkills onOpenGithubReadme={() => setGithubReadmeOpen(true)} />
              <ContactSection presetInquiryType={presetInquiryType} />
            </>
          )}

          {route.view === 'case-study' && activeProject && (
            <div className="pt-20">
              <CaseStudyView
                project={activeProject}
                onBack={() => navigateHome('work')}
                onSelectProject={openCaseStudy}
                onStartProject={jumpToContact}
              />
            </div>
          )}

          {route.view === 'admin' && (
            <div className="pt-20">
              <AdminConsole onBack={() => navigateHome('top')} />
            </div>
          )}
        </main>

        <Footer
          onOpenAdmin={openAdmin}
          onOpenGithubReadme={() => setGithubReadmeOpen(true)}
          onNavigateHome={navigateHome}
        />

        <GitHubProfileReadmeModal
          open={githubReadmeOpen}
          onClose={() => setGithubReadmeOpen(false)}
        />
      </div>
    </PortfolioErrorBoundary>
  );
}

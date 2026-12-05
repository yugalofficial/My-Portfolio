import { useCallback, useEffect, useState } from 'react';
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
import { PROJECTS } from './data/portfolioData';

type RouteState =
  | { view: 'home' }
  | { view: 'case-study'; slug: string }
  | { view: 'admin' };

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
      document.title = 'Admin Console — Yugal';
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
            <AboutAndSkills />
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
            <AdminConsole
              onBack={() => navigateHome('top')}
              onPortfolioStateChanged={() => {}}
            />
          </div>
        )}
      </main>

      <Footer onOpenAdmin={openAdmin} onNavigateHome={navigateHome} />
    </div>
  );
}

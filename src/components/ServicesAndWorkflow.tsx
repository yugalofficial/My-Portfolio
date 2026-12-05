import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  ENGINEERING_CAPABILITIES,
  SERVICES,
  WORKFLOW_STAGES,
} from '../data/portfolioData';

interface ServicesAndWorkflowProps {
  onSelectService: (inquiryType: string) => void;
}

export function ServicesAndWorkflow({ onSelectService }: ServicesAndWorkflowProps) {
  const [activeStageId, setActiveStageId] = useState(WORKFLOW_STAGES[0].id);
  const [activeCapabilityId, setActiveCapabilityId] = useState(ENGINEERING_CAPABILITIES[0].id);

  const activeStage =
    WORKFLOW_STAGES.find((stage) => stage.id === activeStageId) ?? WORKFLOW_STAGES[0];

  const activeCapability =
    ENGINEERING_CAPABILITIES.find((cap) => cap.id === activeCapabilityId) ??
    ENGINEERING_CAPABILITIES[0];

  return (
    <>
      {/* Engineering Capabilities + Services for Founders & Remote Teams */}
      <section id="services" className="border-b border-white/[0.08] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* 5-Pillar Engineering Capabilities Matrix (Zero Percentage Bars) */}
          <div className="border-b border-white/[0.08] pb-16">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#9B7BFF]">Engineering Capabilities</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3F2F0] sm:text-4xl">
                  Five interconnected disciplines behind every system I ship.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#9296A3]">
                No invented skill bars—just concrete engineering layers proven across shipped
                hackathons, AI prototypes, and full-stack platforms.
              </p>
            </div>

            {/* Interactive Capability Selector + Architecture Detail Panel */}
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                role="tablist"
                aria-label="Engineering capability pillars"
                className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"
              >
                {ENGINEERING_CAPABILITIES.map((cap) => {
                  const active = cap.id === activeCapability.id;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCapabilityId(cap.id)}
                      className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors duration-150 ${
                        active
                          ? 'border-[#9B7BFF]/70 bg-[#191C24] text-[#F3F2F0]'
                          : 'border-white/[0.08] bg-[#111319] text-[#9296A3] hover:border-white/20 hover:text-[#F3F2F0]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] tabular-nums text-[#76B8FF]">
                          {cap.index}
                        </p>
                        <p className="mt-0.5 font-display text-base font-semibold text-[#F3F2F0]">
                          {cap.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#9296A3]">{cap.tagline}</p>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          active ? 'translate-x-0.5 text-[#9B7BFF]' : 'text-white/25'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={activeCapability.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.10] bg-[#111319] p-6 sm:p-8 lg:col-span-7"
              >
                <div>
                  <p className="font-mono text-xs text-[#9B7BFF] tabular-nums">
                    Capability {activeCapability.index} of 05 · {activeCapability.name}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F3F2F0]">
                    {activeCapability.tagline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#B2B6C4] sm:text-base">
                    {activeCapability.description}
                  </p>

                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <p className="text-xs font-medium text-[#9296A3]">
                      Core Technologies &amp; Patterns
                    </p>
                    <p className="mt-2 font-mono text-xs leading-loose text-[#E2E4EC]">
                      {activeCapability.systems.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                  <div>
                    <p className="text-[11px] font-medium text-[#9296A3]">Applied Directly In</p>
                    <p className="mt-0.5 text-xs font-medium text-[#76B8FF]">
                      {activeCapability.appliedIn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectService('Start a Project')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#F3F2F0] whitespace-nowrap transition-colors hover:text-[#9B7BFF]"
                  >
                    <span>Discuss this capability</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Services for Founders & Remote Teams */}
          <div className="mt-16">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#9B7BFF]">Services for Founders &amp; Teams</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3F2F0] sm:text-4xl">
                  Practical technology. Thoughtful engineering. Cost-conscious development.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#9296A3]">
                Built for US, UK, European, and Indian founders seeking rapid AI prototypes, as
                well as engineering teams hiring remote AI &amp; full-stack interns or full-time
                builders.
              </p>
            </div>

            {/* Dual-Track Engagement Bar: Global Founders vs Remote Engineering Teams */}
            <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-white/[0.10] bg-[#111319] p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <p className="font-mono text-xs text-[#76B8FF]">For Founders &amp; Startups</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D0D4E0]">
                  Turn early AI ideas into working prototypes, RAG assistants, or internal workflow
                  automations with clear scope, async updates, and lean cloud budgets.
                </p>
              </div>
              <div className="border-t border-white/[0.08] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <p className="font-mono text-xs text-[#9B7BFF]">
                  For Remote Hiring &amp; Internships (US · UK · EU · India)
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D0D4E0]">
                  Available for remote AI Engineer, Generative AI, Full-Stack, and GTM Engineering
                  roles or internships—bringing documented GitHub repos, hackathon execution, and
                  strong CS fundamentals.
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service) => (
                <motion.div
                  key={service.number}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-col justify-between bg-[#111319] p-7 transition-colors duration-150 hover:bg-[#191C24]"
                >
                  <div>
                    <p className="font-mono text-xs text-[#9296A3] tabular-nums">
                      {service.number}
                    </p>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#F3F2F0]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A8ACB8]">
                      {service.summary}
                    </p>
                    <ul className="mt-5 space-y-2 text-xs leading-relaxed text-[#D0D4E0]">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span aria-hidden="true" className="text-[#9B7BFF]">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {service.note && (
                      <p className="mt-4 text-xs text-[#76B8FF]">{service.note}</p>
                    )}
                  </div>

                  <div className="mt-6 border-t border-white/[0.07] pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectService(
                          service.number === '02' || service.number === '05'
                            ? 'AI / Automation Consultation'
                            : service.number === '03'
                              ? 'Startup Collaboration'
                              : 'Start a Project'
                        )
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#E2E4EC] transition-colors hover:text-[#9B7BFF]"
                    >
                      <span>Discuss {service.title.split('&')[0].trim()}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Idea-to-Product Interactive 7-Stage Workflow */}
      <section className="border-b border-white/[0.08] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#9B7BFF]">Execution Cadence</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3F2F0] sm:text-4xl">
              From scoped problem to deployed software in seven disciplined stages.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A8ACB8] sm:text-base">
              AI-assisted workflows accelerate prototyping and debugging—while architecture
              decisions, testing, and clean implementation remain firmly engineer-led.
            </p>
          </div>

          {/* Interactive Step Selector */}
          <div
            role="tablist"
            aria-label="Idea to product development workflow stages"
            className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
          >
            {WORKFLOW_STAGES.map((stage) => {
              const active = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStageId(stage.id)}
                  className={`flex min-h-[58px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                    active
                      ? 'border-[#9B7BFF]/80 bg-[#191C24] text-[#F3F2F0]'
                      : 'border-white/[0.08] bg-[#111319] text-[#9296A3] hover:border-white/20 hover:text-[#F3F2F0]'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums text-[#76B8FF]">
                    {stage.step}
                  </span>
                  <span className="mt-0.5 font-display text-sm font-semibold whitespace-nowrap">
                    {stage.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Stage Details */}
          <motion.div
            key={activeStage.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-6 grid grid-cols-1 gap-8 rounded-2xl border border-white/[0.10] bg-[#111319] p-6 sm:p-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-[#9B7BFF] tabular-nums">
                Stage {activeStage.step} of 07 · {activeStage.name}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F3F2F0]">
                {activeStage.summary}
              </h3>
              <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#D0D4E0]">
                {activeStage.whatHappens.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-[#76B8FF]">
                      —
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <p className="text-xs font-medium text-[#9296A3]">Stage Deliverable</p>
                <p className="mt-1.5 text-sm font-medium text-[#F3F2F0]">
                  {activeStage.deliverable}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#9296A3]">
                  Role of AI-Assisted Engineering
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A8ACB8]">
                  {activeStage.aiRole}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

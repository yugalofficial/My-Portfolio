import bioPortraitImg from '../assets/images/bio_yugal_portrait_1796499043615.jpg';
import envIntelligenceConceptImg from '../assets/images/project_env_intelligence_1796414044145.jpg';
import medichatConceptImg from '../assets/images/project_medichat_rag_1796414044447.jpg';
import campusConnectConceptImg from '../assets/images/project_campus_connect_1796414045139.jpg';
import hospitalTrackerConceptImg from '../assets/images/project_hospital_tracker_1796414044372.jpg';
import envIntelligenceImg from '../assets/images/project_env_intel_v2_1798202927662.jpg';
import medichatRagImg from '../assets/images/project_medichat_rag_v2_1798202931055.jpg';
import campusConnectImg from '../assets/images/project_campus_connect_v2_1798202929594.jpg';
import hospitalTrackerImg from '../assets/images/project_hospital_tracker_v2_1798202932662.jpg';
import envPipelineImg from '../assets/images/case_env_pipeline_v2_1798202931025.jpg';
import ragPipelineImg from '../assets/images/case_rag_pipeline_v2_1798202931535.jpg';
import { resolvePublicAsset } from '../config/backendConfig';
import type { ProjectCaseStudy } from '../types/portfolio';

export const PROFILE = {
  name: 'Yugal',
  studioName: 'YUGAL',
  role: 'AI Engineer · Product Builder · Full-Stack Developer',
  location: 'New Delhi, India',
  email: 'yugalna28@gmail.com',
  phoneDisplay: '+91-9711828344',
  phoneHref: 'tel:+919711828344',
  whatsappHref: 'https://wa.me/919711828344',
  linkedin: 'https://linkedin.com/in/yugalofficial',
  github: 'https://github.com/YugalOfficial',
  resumeUrl: resolvePublicAsset('assets/aistudio/Yugal_Ai_Resume_ec81b4a5.pdf'),
  resumeFilename: 'Yugal_AI_Software_Engineer_Resume.pdf',
  heroPortrait: resolvePublicAsset('assets/aistudio/file_00000000d7408211bc95b74ef9cd710e_185787fd.png'),
  bioPortrait: bioPortraitImg,
};

export const MARQUEE_ENTITIES: readonly string[] = [
  'University of Delhi',
  'Smart India Hackathon',
  'C-DAC Cyber Gyan',
  'Physics Wallah',
  'ISRO GNSS',
  'Google Gemini',
  'LangChain',
  'FastAPI',
  'Firebase',
  'WEBSTERS DU',
];

export interface EditorialPillar {
  index: string;
  title: string;
  description: string;
  linkLabel: string;
  targetSection: string;
}

export const WHAT_I_DO_PILLARS: readonly EditorialPillar[] = [
  {
    index: '01',
    title: 'AI & RAG Systems',
    description:
      'Citation-grounded document assistants, semantic FAISS retrieval, and schema-constrained Gemini and Llama workflows built for accuracy over hype.',
    linkLabel: 'See systems',
    targetSection: 'systems',
  },
  {
    index: '02',
    title: 'Full-Stack MVPs',
    description:
      'Rapid startup prototypes and responsive React, TypeScript, FastAPI, and Firebase web apps engineered with clean architecture and real velocity.',
    linkLabel: 'Selected work',
    targetSection: 'work',
  },
  {
    index: '03',
    title: 'Workflow Automation',
    description:
      'Cutting manual copy-paste work through lean REST APIs, Google Apps Script backends, and structured AI pipelines at minimal cloud cost.',
    linkLabel: 'Start a build',
    targetSection: 'contact',
  },
];

export interface SystemRowItem {
  slug: string;
  title: string;
  description: string;
  venue: string;
  thumbnail: string;
}

export const CORE_SYSTEM_ROWS: readonly SystemRowItem[] = [
  {
    slug: 'environmental-intelligence-platform',
    title: 'Environmental Intelligence & Policy AI',
    description:
      'Multi-station Delhi-NCR pollution attribution and Gemini policy recommendations built for real civic action.',
    venue: 'Smart India Hackathon Grand Finalist',
    thumbnail: envIntelligenceImg,
  },
  {
    slug: 'medichat-rag-assistant',
    title: 'Citation-Grounded Medical RAG',
    description:
      'End-to-end PDF semantic chunking, FAISS vector search, and transparent page-level answer grounding.',
    venue: 'MediChat · LangChain & Groq Llama 3.1',
    thumbnail: medichatRagImg,
  },
  {
    slug: 'campus-connect-platform',
    title: 'Real-Time Campus Operations',
    description:
      'Event registrations, Firebase Auth, and live Firestore announcements shipped as a functional MVP.',
    venue: '3rd Position · Shivaji College Hackathon',
    thumbnail: campusConnectImg,
  },
  {
    slug: 'smart-hospital-bed-tracker',
    title: 'Zero-Ops Civic Healthcare APIs',
    description:
      'Location-aware hospital search and bed tracking backed by Google Apps Script, Sheets, and Maps.',
    venue: 'Smart Hospital Bed Tracker · New Delhi',
    thumbnail: hospitalTrackerImg,
  },
];

export interface ImpactMetric {
  value: string;
  label: string;
}

export const IMPACT_NUMBERS: readonly ImpactMetric[] = [
  { value: '200+', label: 'Hours in C-DAC cybersecurity labs' },
  { value: '110+', label: 'Verified student enrollments driven' },
  { value: '₹4.1L+', label: 'Attributed digital outreach revenue' },
  { value: '7.28', label: 'B.Sc. CS CGPA · University of Delhi' },
];

export interface SkillGroup {
  category: string;
  items: string[];
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'SQL', 'C++', 'HTML5', 'CSS3', 'TypeScript', 'JavaScript'],
  },
  {
    category: 'AI & LLMs',
    items: [
      'RAG Architectures',
      'LangChain',
      'FAISS Vector Search',
      'HuggingFace Embeddings',
      'Google Gemini API',
      'Prompt Engineering',
      'Semantic Search',
    ],
  },
  {
    category: 'AI Development Tools',
    items: [
      'Claude',
      'ChatGPT',
      'Gemini',
      'Google AI Studio',
      'Google Stitch',
      'GitHub Copilot',
      'Antigravity',
    ],
  },
  {
    category: 'Web & Backend',
    items: [
      'FastAPI',
      'REST APIs',
      'Google Apps Script',
      'React',
      'Streamlit',
      'Bootstrap 5',
      'Tailwind CSS',
      'Chart.js',
    ],
  },
  {
    category: 'Cloud, Databases & Core CS',
    items: [
      'Firebase Firestore',
      'Google Sheets',
      'Render',
      'GitHub Pages',
      'Git / GitHub',
      'Data Structures & Algorithms',
      'OOP & RESTful Architecture',
    ],
  },
];

export interface CertificationItem {
  title: string;
  issuer: string;
  detail: string;
}

export const CERTIFICATIONS: readonly CertificationItem[] = [
  {
    title: 'ISRO GNSS Certification',
    issuer: 'ISRO — Global Navigation Satellite System Exam',
    detail: 'Completed with Grade B+',
  },
  {
    title: 'Google AI Essentials',
    issuer: 'Coursera (Google)',
    detail: 'Practical AI concepts and responsible adoption',
  },
  {
    title: 'Google Prompting Essentials',
    issuer: 'Coursera (Google)',
    detail: 'Structured prompting and iterative evaluation',
  },
  {
    title: 'Artificial Intelligence: Navigating Regulations & Standards',
    issuer: 'Infosys Springboard',
    detail: 'Responsible AI practices, governance frameworks & compliance',
  },
  {
    title: 'What Is Generative AI?',
    issuer: 'LinkedIn Learning',
    detail: 'Foundations of generative models and real-world applications',
  },
  {
    title: 'Microsoft Azure Fundamentals Cloud Skills Challenge',
    issuer: 'Microsoft',
    detail: 'Core cloud architecture and deployment concepts',
  },
  {
    title: 'LaTeX for Academic Writing',
    issuer: 'University of Delhi',
    detail: 'Prepared structured technical & research documentation',
  },
];

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  highlights: string[];
}

export const EXPERIENCE_TIMELINE: readonly ExperienceItem[] = [
  {
    period: 'Sep 2024 – Apr 2026',
    role: 'Campus Ambassador',
    organization: 'Physics Wallah',
    location: 'Delhi, India',
    highlights: [
      'Ran digital outreach campaigns driving 110+ verified student enrollments and INR 4.1 lakh+ in attributed revenue.',
      'Analyzed campaign performance and optimized engagement strategies to improve learner acquisition and retention.',
    ],
  },
  {
    period: 'May 2025 – Jul 2025',
    role: 'Cybersecurity Intern — Ethical Hacking & Penetration Testing',
    organization: 'Centre for Development of Advanced Computing (C-DAC)',
    location: 'Noida, India',
    highlights: [
      'Completed a Government of India-backed internship with 200+ hours of hands-on labs in ethical hacking, vulnerability assessment, and penetration testing.',
      'Applied network security, Linux, OWASP Top 10, and authentication concepts in controlled environments.',
    ],
  },
  {
    period: 'Sep 2024 – May 2025',
    role: 'Secretary — WEBSTERS (Computer Science Society)',
    organization: 'Shivaji College, University of Delhi',
    location: 'Delhi, India',
    highlights: [
      'Coordinated student teams to organize technical workshops, hackathons, and coding events.',
      'Prepared technical documentation, event reports, and academic resources using LaTeX.',
    ],
  },
];

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  score: string;
  coursework?: string;
}

export const EDUCATION_LIST: readonly EducationItem[] = [
  {
    period: 'Jul 2022 – Jul 2026',
    degree: 'B.Sc. Computer Science (NEP UGCF 2022)',
    institution: 'University of Delhi',
    score: 'CGPA: 7.284 / 10',
    coursework:
      'AI, Machine Learning, NLP, Software Engineering, DBMS, Operating Systems, Computer Networks, DSA',
  },
  {
    period: '2022',
    degree: 'Senior Secondary (CBSE)',
    institution: 'Dr. Rajendra Prasad Kendriya Vidyalaya',
    score: '82.8%',
  },
  {
    period: '2020',
    degree: 'Secondary (CBSE)',
    institution: 'Dr. Rajendra Prasad Sarvodaya Vidyalaya',
    score: '79.8%',
  },
];

export const PROJECTS: readonly ProjectCaseStudy[] = [
  {
    slug: 'environmental-intelligence-platform',
    number: '01',
    year: '2025',
    title: 'AI-Powered Environmental Intelligence Platform',
    shortTitle: 'Environmental Intelligence',
    valueProposition:
      'Multi-station air quality analytics and Gemini-powered pollution source attribution with structured policy recommendations for Delhi-NCR.',
    problemCategory: 'Environmental AI & Civic Analytics',
    status: 'Hackathon MVP',
    achievement: 'Smart India Hackathon Grand Finalist',
    thumbnail: envIntelligenceImg,
    thumbnailAlt:
      'Dark-studio widescreen display showcasing the Environmental Intelligence Platform dashboard with Delhi-NCR air quality map, PM2.5 charts, and policy recommendations',
    gallery: [
      {
        src: envPipelineImg,
        alt: 'Minimalist 3D terrain contour model showing Delhi-NCR telemetry nodes feeding coral data curves into an analytical glass prism',
        caption: 'Telemetry & Attribution Architecture — Multi-station readings converge into FastAPI & Gemini policy synthesis.',
      },
      {
        src: envIntelligenceConceptImg,
        alt: 'Editorial topographic atmospheric flow visualization across metropolitan air quality monitoring stations',
        caption: 'Regional Air Quality Flow — Conceptual visualization of Delhi-NCR particulate dispersion tracking.',
      },
    ],
    technologies: [
      'Python',
      'FastAPI',
      'Google Gemini API',
      'Bootstrap 5',
      'Chart.js',
      'REST APIs',
      'Render',
    ],
    repos: [
      {
        label: 'Source & Policy Engine',
        url: 'https://github.com/yugalshivaji/Source-Policy-Engine',
      },
      {
        label: 'AQI Forecasting Repo',
        url: 'https://github.com/yugalshivaji/AQI-Forecasting',
      },
    ],
    liveDemoNote:
      'Deployed on Render during the Smart India Hackathon Grand Finale; complete source code and architecture are inspectable on GitHub.',
    overview:
      'Engineered for the Smart India Hackathon (SIH), this AI-powered environmental analytics platform aggregates multi-station monitoring readings across Delhi-NCR, attributes primary pollution contributors, and generates structured, actionable policy recommendations through FastAPI and Google Gemini.',
    problem:
      'Raw AQI dashboards report numbers without explaining regional pollution drivers or translating trends into concrete interventions for civic planners and citizens.',
    whyItExists:
      'Bridges the gap between passive air quality telemetry and timely decision-making by pairing interactive station analytics with structured AI attribution and policy synthesis.',
    targetUsers: [
      'Environmental analysts and municipal decision-makers evaluating regional spikes',
      'Civic researchers tracking PM2.5, PM10, and multi-station pollution patterns',
      'Citizens seeking transparent, plain-language air quality context',
    ],
    roleAndContribution: [
      'Designed and built scalable FastAPI REST APIs powering Gemini-driven source attribution and structured policy outputs.',
      'Engineered responsive Bootstrap and Chart.js analytical dashboards to visualize station-level trends clearly.',
      'Used AI-assisted workflows across architecture iteration, debugging, and rapid MVP refinement for the SIH Grand Finale.',
    ],
    objectives: [
      'Turn fragmented Delhi-NCR air quality metrics into an understandable regional dashboard.',
      'Produce structured, repeatable policy recommendations instead of free-form LLM text.',
      'Ship a reliable, Render-deployed prototype ready for live national evaluation.',
    ],
    coreFunctionality: [
      'Multi-station Delhi-NCR air quality comparison and trend charting with Chart.js.',
      'FastAPI endpoints returning structured JSON source-attribution analysis via Google Gemini.',
      'Actionable, categorized policy recommendations mapped to severity thresholds.',
      'Dedicated AQI forecasting module supporting proactive air quality alerts.',
    ],
    architectureSummary:
      'A decoupled Python FastAPI service ingests monitoring data, formats context prompts for Google Gemini to emit schema-consistent attribution and policy JSON, and serves responsive Chart.js dashboards deployed on Render.',
    architectureNodes: [
      {
        id: 'ingestion',
        label: 'Station Telemetry',
        layer: 'Data Layer',
        detail: 'Normalizes Delhi-NCR station readings and particulate indicators for downstream analysis.',
      },
      {
        id: 'fastapi',
        label: 'FastAPI REST Engine',
        layer: 'Backend API',
        detail: 'Validates requests, orchestrates forecasting and attribution endpoints, and enforces structured response contracts.',
      },
      {
        id: 'gemini',
        label: 'Google Gemini Attribution',
        layer: 'AI Reasoning',
        detail: 'Synthesizes probable emission contributors and prioritized civic policy steps from station trends.',
      },
      {
        id: 'dashboard',
        label: 'Chart.js & Bootstrap UI',
        layer: 'Client Layer',
        detail: 'Renders responsive multi-station trend graphs and readable policy briefs for rapid review.',
      },
    ],
    technologyDecisions: [
      {
        choice: 'FastAPI over monolithic scripts',
        rationale:
          'Typed request/response schemas and async I/O keep Gemini latency predictable and easy to test.',
      },
      {
        choice: 'Chart.js + Bootstrap 5',
        rationale:
          'Fast, lightweight visualization stack that remained crisp on projector and mobile screens during judging.',
      },
      {
        choice: 'Two modular repositories',
        rationale:
          'Separating AQI forecasting from the Source & Policy Engine enabled parallel team iteration without merge bottlenecks.',
      },
    ],
    aiIntegration: {
      summary:
        'Google Gemini transforms station readings and contextual indicators into structured pollution source attributions and prioritized civic interventions.',
      safeguards: [
        'Strict structured prompt templates to prevent vague or ungrounded policy claims.',
        'Backend schema validation before forwarding LLM output to dashboard visualizations.',
        'Clear separation between observed station metrics and AI-generated recommendations.',
      ],
    },
    developmentProcess: [
      'Mapped Delhi-NCR air quality workflows and hackathon evaluation rubric with teammates.',
      'Prototyped FastAPI contracts and Gemini attribution prompts in parallel with dashboard charts.',
      'Deployed to Render, load-tested endpoints, and presented live at the Smart India Hackathon Grand Finale.',
    ],
    challenges: [
      {
        challenge: 'Inconsistent LLM formatting breaking frontend dashboard cards.',
        solution:
          'Introduced strict JSON prompt schemas and backend validation with safe fallback messaging.',
      },
      {
        challenge: 'Tight hackathon iteration window across frontend, backend, and forecasting.',
        solution:
          'Split the system into clean REST boundaries and leveraged AI-assisted debugging to ship reliably on time.',
      },
    ],
    walkthrough: [
      {
        step: '01',
        title: 'Inspect Station Metrics',
        detail: 'Select Delhi-NCR monitoring stations to compare particulate levels and historical trends.',
      },
      {
        step: '02',
        title: 'Run Source Attribution',
        detail: 'FastAPI queries Google Gemini with normalized telemetry to identify probable pollution drivers.',
      },
      {
        step: '03',
        title: 'Review Actionable Policy',
        detail: 'Interactive dashboard renders structured short-term and long-term civic recommendations.',
      },
    ],
    resultsAndAchievements: [
      'Selected as Grand Finalist at the Smart India Hackathon (SIH).',
      'Delivered two clean open-source repositories covering both AQI Forecasting and Source-Policy Engine.',
    ],
    currentStatusDetail:
      'Completed Hackathon MVP deployed on Render during evaluation, with full source code maintained on GitHub.',
    futureRoadmap: [
      'Integrate continuous live government telemetry feeds with automated anomaly alerts.',
      'Add spatial heatmaps and exportable PDF policy briefs for municipal stakeholders.',
    ],
    relatedSlugs: ['medichat-rag-assistant', 'smart-hospital-bed-tracker'],
  },
  {
    slug: 'medichat-rag-assistant',
    number: '02',
    year: '2025',
    title: 'MediChat — Medical Knowledge Assistant',
    shortTitle: 'MediChat RAG',
    valueProposition:
      'Retrieval-Augmented Generation assistant that ingests medical PDFs and returns source-grounded answers with transparent page-level citations.',
    problemCategory: 'Generative AI & Document Intelligence (RAG)',
    status: 'Working Prototype',
    achievement: 'End-to-End Citation-Grounded RAG Pipeline',
    thumbnail: medichatRagImg,
    thumbnailAlt:
      'Dark-studio laptop displaying the MediChat split-screen RAG assistant with highlighted medical reference document, grounded citations, and vector graph',
    gallery: [
      {
        src: ragPipelineImg,
        alt: '3D smoked-glass document planes breaking into semantic embedding cubes aligned along an electric coral retrieval laser beam',
        caption: 'RAG Retrieval Pipeline — PDF semantic chunking, FAISS vector indexing, and grounded passage selection.',
      },
      {
        src: medichatConceptImg,
        alt: 'Minimalist smoked glass layers and coherent light beams symbolizing semantic retrieval inside medical documents',
        caption: 'Document Grounding Concept — Layered verification separating retrieved evidence from generated synthesis.',
      },
    ],
    technologies: [
      'Python',
      'Streamlit',
      'LangChain',
      'FAISS',
      'HuggingFace Embeddings',
      'Groq Llama 3.1',
      'RAG',
    ],
    repos: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/yugalofficial/Medical-Chatbot',
      },
    ],
    overview:
      'MediChat is a modular Retrieval-Augmented Generation (RAG) assistant engineered to answer questions directly from uploaded or indexed medical reference PDFs—combining semantic chunking, HuggingFace embeddings, FAISS similarity search, and Groq Llama 3.1 with explicit page-level citations.',
    problem:
      'Standard chatbots hallucinate plausible-sounding medical details without pointing to verifiable source material, making them untrustworthy for document study and reference lookup.',
    whyItExists:
      'Demonstrates how strict semantic retrieval, grounded prompting, and transparent page citations dramatically improve reliability in sensitive knowledge domains.',
    targetUsers: [
      'Medical students and researchers searching dense textbook or guideline PDFs',
      'Healthcare operations teams needing traceable reference lookups',
      'Engineering teams evaluating practical, low-latency RAG architectures',
    ],
    roleAndContribution: [
      'Engineered the complete PDF ingestion pipeline: text extraction, overlap-aware semantic chunking, HuggingFace embeddings, and FAISS vector indexing.',
      'Implemented grounded prompt templates, response validation, and transparent page-level citation formatting.',
      'Built a clean Streamlit UI with session-based chat history, modular retrieval components, and structured error handling.',
    ],
    objectives: [
      'Ground every generated answer strictly in retrieved document passages.',
      'Attach page-level citations so users can verify statements immediately.',
      'Keep ingestion, retrieval, prompting, and UI cleanly separated for maintainability.',
    ],
    coreFunctionality: [
      'Automated PDF loading, semantic chunking, and persistent FAISS vector indexing.',
      'Top-K semantic similarity retrieval via HuggingFace sentence embeddings.',
      'Fast LLM synthesis using Groq Llama 3.1 constrained to retrieved context.',
      'Session chat history and configurable API settings inside a responsive Streamlit app.',
    ],
    architectureSummary:
      'Documents flow through an offline/on-demand ingestion module into a FAISS vector index; user queries retrieve the highest-similarity chunks with page metadata and pass them into a citation-enforced Groq Llama 3.1 prompt.',
    architectureNodes: [
      {
        id: 'pdf-chunking',
        label: 'PDF Semantic Chunking',
        layer: 'Ingestion',
        detail: 'Extracts text with page numbers and splits content into overlap-preserving semantic chunks.',
      },
      {
        id: 'faiss-index',
        label: 'HuggingFace + FAISS Index',
        layer: 'Vector Store',
        detail: 'Encodes chunks into dense embeddings and indexes them locally in FAISS for sub-second similarity lookup.',
      },
      {
        id: 'grounded-llm',
        label: 'Groq Llama 3.1 Grounding',
        layer: 'Generation',
        detail: 'Answers strictly from retrieved passages with explicit page citations and abstention when evidence is missing.',
      },
      {
        id: 'streamlit-ui',
        label: 'Streamlit Chat Interface',
        layer: 'Application UI',
        detail: 'Maintains session history, displays cited page references, and handles API errors gracefully.',
      },
    ],
    technologyDecisions: [
      {
        choice: 'FAISS + HuggingFace Embeddings',
        rationale:
          'Zero external vector-database cost with fast local similarity search and predictable deployment.',
      },
      {
        choice: 'Groq Llama 3.1',
        rationale:
          'Low-latency inference makes multi-turn document Q&A feel immediate during interactive lookup.',
      },
      {
        choice: 'Modular Python architecture',
        rationale:
          'Clean separation of ingestion, retrieval, and prompting makes swapping models or vector stores straightforward.',
      },
    ],
    aiIntegration: {
      summary:
        'LangChain orchestrates FAISS retrieval and Groq Llama 3.1 generation with strict grounding instructions and source-page attribution.',
      safeguards: [
        'Explicit citation-only prompting so unsupported questions decline instead of guessing.',
        'Non-diagnostic educational framing with transparent page-number verification.',
        'Structured exception handling around embedding, retrieval, and LLM API calls.',
      ],
    },
    developmentProcess: [
      'Benchmarked chunk sizes and overlap ratios on multi-page medical reference PDFs.',
      'Iterated on grounding prompts until answers consistently cited exact source pages.',
      'Refactored notebook experiments into clean, reusable Python modules and a Streamlit UI.',
    ],
    challenges: [
      {
        challenge: 'Chunk boundaries splitting clinical context mid-paragraph.',
        solution:
          'Added overlap-aware recursive chunking while preserving document and page metadata on every chunk.',
      },
      {
        challenge: 'Hallucinated extrapolations when a PDF lacked the answer.',
        solution:
          'Enforced strict context-only system instructions and explicit source-page citations in the response format.',
      },
    ],
    walkthrough: [
      {
        step: '01',
        title: 'Ingest Medical PDFs',
        detail: 'PDFs are chunked semantically, embedded with HuggingFace models, and indexed in FAISS.',
      },
      {
        step: '02',
        title: 'Retrieve Top Passages',
        detail: 'Incoming queries match the closest semantic vectors along with page metadata.',
      },
      {
        step: '03',
        title: 'Generate Cited Answer',
        detail: 'Groq Llama 3.1 synthesizes a clear answer backed by verifiable page-level references.',
      },
    ],
    resultsAndAchievements: [
      'Built an end-to-end, reproducible RAG architecture reducing unsupported answers via page-level grounding.',
      'Published clean modular source code on GitHub for review and extension.',
    ],
    currentStatusDetail:
      'Working Python/Streamlit prototype with modular ingestion, retrieval, and chat components available on GitHub.',
    transparencyNote:
      'Built strictly as an informational medical document assistant—not a substitute for licensed clinical advice or diagnosis.',
    futureRoadmap: [
      'Add hybrid BM25 + dense vector reranking for rare medical terminology.',
      'Expose a FastAPI backend with side-by-side PDF highlight preview in React.',
    ],
    relatedSlugs: ['environmental-intelligence-platform', 'campus-connect-platform'],
  },
  {
    slug: 'campus-connect-platform',
    number: '03',
    year: '2025',
    title: 'Campus Connect — Campus Management Platform',
    shortTitle: 'Campus Connect',
    valueProposition:
      'Full-stack university platform simplifying campus event registrations, real-time announcements, authentication, and student engagement.',
    problemCategory: 'Full-Stack Web Platform & EdTech',
    status: 'Hackathon MVP',
    achievement: '3rd Position — Shivaji College Internal Hackathon',
    thumbnail: campusConnectImg,
    thumbnailAlt:
      'Dark-studio desktop monitor and smartphone displaying the Campus Connect university platform with live event cards, announcements, and schedule grid',
    gallery: [
      {
        src: campusConnectConceptImg,
        alt: 'Editorial twilight architectural view of a modern glass university innovation pavilion representing Campus Connect',
        caption: 'Campus Experience Concept — Unifying fragmented college announcements, workshops, and hackathon sign-ups.',
      },
    ],
    technologies: [
      'React',
      'TypeScript',
      'Firebase Auth',
      'Cloud Firestore',
      'Tailwind CSS',
      'Google AI Studio',
    ],
    repos: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/yugalshivaji/Campus-Connect-V2',
      },
    ],
    overview:
      'Campus Connect is a real-time university event and engagement platform engineered during the Shivaji College Internal Hackathon, combining React, TypeScript, Tailwind CSS, Firebase Authentication, and Cloud Firestore to replace scattered college WhatsApp messages and Google Forms.',
    problem:
      'Students miss society workshops, deadlines, and hackathons because announcements are fragmented across dozens of informal chat groups and disconnected registration forms.',
    whyItExists:
      'Centralizes campus announcements, authenticated event sign-ups, and society coordination inside one fast, responsive web app.',
    targetUsers: [
      'University students discovering workshops, fests, and society announcements',
      'Student society secretaries and hackathon organizers managing registrations',
      'Faculty coordinators reviewing campus event participation',
    ],
    roleAndContribution: [
      'Built modular React + TypeScript components styled with responsive, accessible Tailwind CSS.',
      'Integrated Firebase Authentication and Firestore real-time collections for secure user flows and live announcements.',
      'Applied AI-assisted prototyping and debugging workflows to ship a polished, prize-winning MVP within hackathon constraints.',
    ],
    objectives: [
      'Provide secure student login and instant one-click event registration.',
      'Sync announcements in real time without manual page reloads.',
      'Maintain clean TypeScript component boundaries and version control discipline.',
    ],
    coreFunctionality: [
      'Authenticated student onboarding and session management via Firebase Auth.',
      'Live event listings with instant Firestore-backed registration tracking.',
      'Real-time campus announcements feed accessible on desktop and mobile.',
      'Responsive Tailwind UI built for rapid scanning between classes.',
    ],
    architectureSummary:
      'A typed React + Tailwind CSS SPA connects directly to Firebase Authentication for identity and Cloud Firestore for real-time event and announcement synchronization.',
    architectureNodes: [
      {
        id: 'react-ui',
        label: 'React + TypeScript SPA',
        layer: 'Frontend',
        detail: 'Modular views for event discovery, registration status, and real-time campus announcements.',
      },
      {
        id: 'firebase-auth',
        label: 'Firebase Authentication',
        layer: 'Identity',
        detail: 'Handles user sign-in and identity state cleanly across campus workflows.',
      },
      {
        id: 'firestore',
        label: 'Cloud Firestore',
        layer: 'Real-Time Database',
        detail: 'Persists events, registrations, and announcements with live snapshot updates.',
      },
    ],
    technologyDecisions: [
      {
        choice: 'React + TypeScript + Tailwind CSS',
        rationale:
          'Strong component typing and rapid responsive styling enabled fast iteration without UI regressions.',
      },
      {
        choice: 'Firebase Auth + Firestore',
        rationale:
          'Eliminated custom backend boilerplate while delivering instant real-time updates for a college hackathon MVP.',
      },
    ],
    developmentProcess: [
      'Identified top campus communication pain points from firsthand experience as Secretary of WEBSTERS CS Society.',
      'Built core auth, event feed, and registration flows rapidly with AI-assisted iteration and code reviews.',
      'Demoed live to faculty and judges, securing 3rd Position in the Shivaji College Internal Hackathon.',
    ],
    challenges: [
      {
        challenge: 'Preventing duplicate registrations and stale UI state during live testing.',
        solution:
          'Structured Firestore listeners and deterministic registration records keyed to authenticated user IDs.',
      },
    ],
    walkthrough: [
      {
        step: '01',
        title: 'Sign In Securely',
        detail: 'Students authenticate via Firebase Auth to access personalized campus workflows.',
      },
      {
        step: '02',
        title: 'Browse Live Announcements & Events',
        detail: 'Firestore streams new society workshops, deadlines, and hackathons in real time.',
      },
      {
        step: '03',
        title: 'Register in One Click',
        detail: 'Students confirm participation with immediate status reflection across devices.',
      },
    ],
    resultsAndAchievements: [
      'Secured 3rd Position in the Shivaji College Internal Hackathon.',
      'Delivered a clean, modular React + TypeScript + Firebase codebase on GitHub.',
    ],
    currentStatusDetail:
      'Functional Hackathon MVP with complete React, TypeScript, Tailwind, and Firebase source code on GitHub.',
    futureRoadmap: [
      'Add QR-code attendance check-in and automated participation certificate exports.',
      'Introduce role-based society organizer dashboards with analytics.',
    ],
    relatedSlugs: ['environmental-intelligence-platform', 'smart-hospital-bed-tracker'],
  },
  {
    slug: 'smart-hospital-bed-tracker',
    number: '04',
    year: '2024',
    title: 'Smart Hospital Bed Tracker',
    shortTitle: 'Hospital Bed Tracker',
    valueProposition:
      'Lightweight, location-aware healthcare web utility helping users locate nearby hospitals and inspect managed bed availability with map navigation.',
    problemCategory: 'Civic Healthcare & Geospatial Web App',
    status: 'Lightweight Web App',
    achievement: 'Zero-Cost Serverless Civic Utility Architecture',
    thumbnail: hospitalTrackerImg,
    thumbnailAlt:
      'Dark-studio tablet and smartphone displaying the Smart Hospital Bed Tracker city map with coral routing path and live ICU and general bed capacity cards',
    gallery: [
      {
        src: hospitalTrackerConceptImg,
        alt: 'Isometric matte charcoal civic cartography map with luminous routing lines connecting nearby hospital nodes',
        caption: 'Civic Geospatial Routing — Zero-ops hospital lookup backed by Google Maps, Geolocation, and Apps Script APIs.',
      },
    ],
    technologies: [
      'JavaScript',
      'Google Apps Script',
      'Google Sheets',
      'Google Maps Platform',
      'Browser Geolocation API',
      'REST APIs',
    ],
    repos: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/yugalshivaji/hospitals',
      },
    ],
    overview:
      'Smart Hospital Bed Tracker is a lightweight, zero-server-cost healthcare web application engineered with JavaScript, Google Maps Platform, Browser Geolocation, and a Google Apps Script + Google Sheets REST backend so users can quickly locate nearby hospitals and view live bed availability.',
    problem:
      'During urgent healthcare situations, families waste critical minutes calling hospitals blindly without knowing distance, route, or current bed status—while smaller clinics lack budgets for heavy custom backend infrastructure.',
    whyItExists:
      'Proves how smart serverless architecture (Google Sheets + Apps Script REST APIs + Google Maps) can deliver real-world civic utility with minimal cost and zero ops overhead.',
    targetUsers: [
      'Patients and families searching for nearby hospitals with available beds',
      'Small clinics or community health coordinators updating capacity via a familiar spreadsheet',
      'Startups and nonprofits needing ultra-low-cost real-time directory architectures',
    ],
    roleAndContribution: [
      'Built clean REST JSON endpoints using Google Apps Script backed by Google Sheets for simple, low-maintenance hospital capacity updates.',
      'Integrated Google Maps Platform and Browser Geolocation API for proximity search, distance awareness, and direct navigation.',
      'Designed a fast, lightweight JavaScript web interface usable even on constrained mobile networks.',
    ],
    objectives: [
      'Make nearby hospital search and map navigation accessible in seconds on mobile.',
      'Allow non-technical hospital staff to update bed counts in a structured spreadsheet.',
      'Keep hosting and operational backend costs effectively zero.',
    ],
    coreFunctionality: [
      'Browser Geolocation-aware nearby hospital discovery.',
      'Interactive Google Maps markers and one-tap navigation routing.',
      'Dynamic bed availability feed served over REST JSON from Google Apps Script + Sheets.',
      'Lightweight client architecture with fast initial load.',
    ],
    architectureSummary:
      'A static JavaScript web client queries a Google Apps Script REST endpoint that reads live rows from Google Sheets and plots nearby facilities on Google Maps using the user’s browser geolocation.',
    architectureNodes: [
      {
        id: 'sheets-db',
        label: 'Google Sheets Data Store',
        layer: 'Managed Data',
        detail: 'Stores hospital names, coordinates, contacts, and live bed counts in an easily editable sheet.',
      },
      {
        id: 'apps-script-api',
        label: 'Google Apps Script REST API',
        layer: 'Serverless API',
        detail: 'Serves validated JSON responses cleanly without dedicated cloud server costs.',
      },
      {
        id: 'maps-client',
        label: 'Google Maps + Geolocation UI',
        layer: 'Client Layer',
        detail: 'Locates the user, highlights nearby hospitals, displays bed availability, and launches map directions.',
      },
    ],
    technologyDecisions: [
      {
        choice: 'Google Apps Script + Google Sheets',
        rationale:
          'Zero-cost serverless backend with an instant admin spreadsheet UI anyone can maintain.',
      },
      {
        choice: 'Vanilla JavaScript + Google Maps Platform',
        rationale:
          'Fastest possible load time and reliable geospatial navigation for urgent mobile lookup.',
      },
    ],
    developmentProcess: [
      'Designed the spreadsheet schema and Apps Script JSON endpoints for reliable reads.',
      'Connected Browser Geolocation and Google Maps markers with clear fallback behavior when location access is denied.',
      'Published the lightweight web app source code on GitHub.',
    ],
    challenges: [
      {
        challenge: 'Handling denied geolocation permissions gracefully on mobile browsers.',
        solution:
          'Built manual search and default regional map framing so hospital bed data remains immediately usable.',
      },
    ],
    walkthrough: [
      {
        step: '01',
        title: 'Detect Nearby Area',
        detail: 'Browser Geolocation centers the map on the user’s current location (with manual fallback).',
      },
      {
        step: '02',
        title: 'Fetch Live Bed Counts',
        detail: 'Apps Script REST API returns current hospital availability managed in Google Sheets.',
      },
      {
        step: '03',
        title: 'Navigate Immediately',
        detail: 'Users inspect hospital availability and open Google Maps routing in one tap.',
      },
    ],
    resultsAndAchievements: [
      'Demonstrated a resilient zero-cost serverless civic healthcare architecture using Google Apps Script, Sheets, and Maps.',
    ],
    currentStatusDetail:
      'Lightweight web application with complete JavaScript and Google Apps Script integration available on GitHub.',
    futureRoadmap: [
      'Add verified hospital update timestamps and emergency filter categories (ICU, oxygen, general beds).',
      'Introduce client-side caching for intermittent mobile connectivity.',
    ],
    relatedSlugs: ['medichat-rag-assistant', 'campus-connect-platform'],
  },
];

// CareerIQ AI — Demonstration Mock Data Store
// All data within this file is synthetic sample data for demonstration purposes.

export const SAMPLE_ENVIRONMENT_NOTICE = "Demonstration Environment — Displaying curated sample data. No real backend or database connection.";

export const MOCK_USER_PROFILES = {
  candidate: {
    id: "usr-cnd-01",
    name: "Alex Chen",
    role: "candidate",
    title: "Senior Full-Stack & Systems Engineer",
    email: "alex.chen@example.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    location: "Seattle, WA (Open to Remote)",
    experienceYears: 6,
    currentCompany: "Stripe",
    bio: "Passionate engineer specializing in high-throughput distributed architectures, React performance optimization, and TypeScript. Looking for Staff/Lead roles.",
    skills: ["React", "TypeScript", "Node.js", "Go", "PostgreSQL", "AWS", "GraphQL", "Docker", "Tailwind CSS"],
    atsScore: 89,
    savedJobsCount: 8,
    activeApplicationsCount: 5,
    interviewsScheduled: 2,
    creditsRemaining: 45
  },
  recruiter: {
    id: "usr-rec-01",
    name: "Sarah Jenkins",
    role: "recruiter",
    title: "Principal Technical Talent Partner",
    company: "Apex Scale Partners",
    email: "s.jenkins@apexscale.demo",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    openRequisitions: 8,
    candidatesInPipeline: 94,
    interviewsThisWeek: 14,
    offersPending: 3
  },
  admin: {
    id: "usr-adm-01",
    name: "Devlin Marcus",
    role: "admin",
    title: "Platform & AI Operations Director",
    email: "admin@careeriq.demo",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    systemStatus: "Healthy",
    activeNodes: 16,
    monthlyQuotaUsedPercent: 68
  }
};

export const MOCK_JOBS = [
  {
    id: "job-01",
    title: "Senior Full-Stack Engineer — Platform",
    company: "Linear",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    remoteType: "Remote (US/EU)",
    salaryRange: "$165,000 - $195,000",
    equity: "0.1% - 0.25%",
    experienceLevel: "Senior (5+ yrs)",
    matchScore: 96,
    matchBreakdown: {
      skills: 98,
      experience: 94,
      techStack: 96,
      cultureFit: 92
    },
    postedDate: "2 days ago",
    applicantCount: 38,
    urgency: "High Priority",
    description: "Linear is building the next-generation project management suite for high-performance software engineering teams. We are seeking a Senior Full-Stack Engineer to architect resilient real-time syncing sync-engines, fluid canvas interactions, and multi-tenant cloud primitives.",
    responsibilities: [
      "Architect and deliver responsive, high-performance web interfaces in React, TypeScript, and modern CSS primitives.",
      "Design zero-latency optimistic UI updates backed by WebSocket streaming and indexedDB local storage.",
      "Collaborate directly with design and product founders on micro-interactions and keyboard-first developer workflows.",
      "Participate in high-urgency platform reliability reviews and distributed data migrations."
    ],
    requirements: [
      "5+ years building production web applications at scale with React & TypeScript.",
      "Deep understanding of browser rendering pipelines, virtual DOM diffing, and WebGL or Canvas rendering.",
      "Demonstrated experience with backend microservices in Node.js, Go, or Rust.",
      "Proven track record of high code craftsmanship, automated testing, and thoughtful PR reviews."
    ],
    benefits: [
      "100% company-paid comprehensive health, dental, and vision insurance",
      "Annual $4,000 home office and workspace stipend",
      "Flexible PTO with mandatory 4-week annual minimum",
      "Parental leave up to 16 weeks fully paid"
    ],
    tags: ["React", "TypeScript", "Node.js", "WebSockets", "GraphQL", "Real-Time"]
  },
  {
    id: "job-02",
    title: "Lead Frontend Architect — Design Systems",
    company: "Vercel",
    companyLogo: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=80&auto=format&fit=crop&q=80",
    location: "New York, NY",
    remoteType: "Hybrid / Remote",
    salaryRange: "$185,000 - $220,000",
    equity: "0.15% - 0.35%",
    experienceLevel: "Lead / Staff (7+ yrs)",
    matchScore: 92,
    matchBreakdown: {
      skills: 94,
      experience: 90,
      techStack: 95,
      cultureFit: 89
    },
    postedDate: "1 day ago",
    applicantCount: 64,
    urgency: "Featured",
    description: "Shape the developer experience for millions of engineers globally. As Lead Frontend Architect, you will govern the Geist design system, Next.js server components integrations, and accessible micro-components.",
    responsibilities: [
      "Lead the evolution of our enterprise design system across 20+ product squads.",
      "Author rigorous accessibility (WCAG AAA) compliance tests and headless token architectures.",
      "Partner with product leadership to standardize telemetry and edge performance benchmarking."
    ],
    requirements: [
      "7+ years in frontend engineering with 3+ years driving cross-company design systems.",
      "Deep expertise in CSS architecture, Tailwind CSS internals, AST transforms, and Tailwind variants.",
      "Exceptional communication skills and history of technical mentorship."
    ],
    benefits: ["Unlimited time off", "401(k) 4% match", "Top-tier Mac hardware refresh every 18 months"],
    tags: ["Design Systems", "React", "Next.js", "Tailwind CSS", "Accessibility"]
  },
  {
    id: "job-03",
    title: "Staff Distributed Systems Engineer",
    company: "Datadog",
    companyLogo: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=80&auto=format&fit=crop&q=80",
    location: "Boston, MA",
    remoteType: "Hybrid",
    salaryRange: "$200,000 - $240,000",
    equity: "$70,000 / yr RSU",
    experienceLevel: "Staff (8+ yrs)",
    matchScore: 88,
    matchBreakdown: {
      skills: 86,
      experience: 92,
      techStack: 88,
      cultureFit: 85
    },
    postedDate: "4 days ago",
    applicantCount: 29,
    urgency: "Normal",
    description: "Scale our event streaming telemetry pipeline processing over 45 trillion metrics daily. You will engineer distributed log aggregators, Kafka consumers, and custom time-series databases.",
    responsibilities: [
      "Architect horizontally scalable ingest pipelines in Go and C++.",
      "Optimize memory allocation profiles and kernel-level network packet throughput.",
      "Lead post-mortems and define high-availability SLA standards."
    ],
    requirements: [
      "Extensive experience with Go, Kubernetes, Kafka, and eBPF observability.",
      "Strong background in distributed consensus algorithms (Raft, Paxos) and storage engines."
    ],
    benefits: ["Comprehensive medical", "Stock purchase plan (ESPP) 15% discount", "Commuter benefits"],
    tags: ["Go", "Kafka", "Kubernetes", "Distributed Systems", "AWS"]
  },
  {
    id: "job-04",
    title: "AI Product & Application Engineer",
    company: "Anthropic Ecosystems",
    companyLogo: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=80&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    remoteType: "Onsite / Hybrid",
    salaryRange: "$190,000 - $230,000",
    equity: "Competitive Options",
    experienceLevel: "Senior (4+ yrs)",
    matchScore: 94,
    matchBreakdown: {
      skills: 95,
      experience: 90,
      techStack: 94,
      cultureFit: 96
    },
    postedDate: "3 hours ago",
    applicantCount: 52,
    urgency: "Hot Role",
    description: "Build user-facing generative AI tools, context-retrieval pipelines, and safety-guided prompt evaluation interfaces that bridge state-of-the-art LLMs with delightful user experiences.",
    responsibilities: [
      "Implement multi-turn agentic workflows and tool-calling interfaces in React and Python.",
      "Build low-latency streaming SSE response parsers with syntax highlighting and diff viewers.",
      "Conduct rigorous synthetic evaluation benchmarks for accuracy and prompt compliance."
    ],
    requirements: [
      "4+ years modern TypeScript/React and Python experience.",
      "Hands-on experience with vector embeddings (Pinecone, pgvector), LangChain, or direct LLM APIs.",
      "Strong aesthetic sensibility and attention to typography, latency, and feedback micro-states."
    ],
    benefits: ["Full catered breakfast/lunch", "Annual learning stipend $5,000", "Health & Wellness stipend"],
    tags: ["AI/LLM", "TypeScript", "Python", "Vector DBs", "React"]
  },
  {
    id: "job-05",
    title: "Senior Cloud Infrastructure Engineer",
    company: "Stripe",
    companyLogo: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=80&auto=format&fit=crop&q=80",
    location: "Seattle, WA",
    remoteType: "Remote (US)",
    salaryRange: "$175,000 - $210,000",
    equity: "$60,000 / yr RSU",
    experienceLevel: "Senior (5+ yrs)",
    matchScore: 85,
    matchBreakdown: {
      skills: 88,
      experience: 85,
      techStack: 84,
      cultureFit: 84
    },
    postedDate: "5 days ago",
    applicantCount: 41,
    urgency: "Normal",
    description: "Ensure 99.999% uptime for global financial transactions. You will lead Terraform infrastructure as code, zero-trust network policies, and multi-region AWS cloud deployments.",
    responsibilities: [
      "Maintain and evolve multi-region Kubernetes clusters handling millions of financial events per minute.",
      "Automate deployment guardrails, canary testing, and secret rotation pipelines.",
      "Partner with security teams to enforce PCI-DSS level 1 compliance."
    ],
    requirements: [
      "5+ years with AWS, Terraform, Kubernetes, and Linux systems internals.",
      "Deep understanding of VPC peering, transit gateways, and IAM least-privilege policies."
    ],
    benefits: ["Stripe equity grant", "Parental leave 24 weeks", "Global medical coverage"],
    tags: ["AWS", "Terraform", "Kubernetes", "Security", "CI/CD"]
  },
  {
    id: "job-06",
    title: "Staff Product Engineer — Canvas & Collaboration",
    company: "Figma",
    companyLogo: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=80&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    remoteType: "Hybrid",
    salaryRange: "$210,000 - $255,000",
    equity: "Generous equity grant",
    experienceLevel: "Staff (7+ yrs)",
    matchScore: 89,
    matchBreakdown: {
      skills: 91,
      experience: 89,
      techStack: 90,
      cultureFit: 86
    },
    postedDate: "1 week ago",
    applicantCount: 77,
    urgency: "Featured",
    description: "Help build the multi-player creative engine of the web. Figma's canvas team pioneers real-time CRDT algorithms, WebAssembly C++ modules, and high-DPI rendering.",
    responsibilities: [
      "Develop collaborative canvas rendering pipelines using WebGL, WebAssembly, and React.",
      "Optimize multiplayer conflict resolution and vector manipulation performance.",
      "Mentor senior engineers on system design and maintainable software patterns."
    ],
    requirements: [
      "7+ years building interactive graphical web applications.",
      "Experience with WebAssembly, C++, or Rust compiled to Web, alongside modern TypeScript.",
      "Deep understanding of math for 2D graphics (matrices, bezier curves, spatial indexing)."
    ],
    benefits: ["Comprehensive healthcare", "401k match 50% up to statutory cap", "Wellness stipends"],
    tags: ["WASM", "WebGL", "TypeScript", "CRDT", "React"]
  }
];

export const MOCK_APPLICATIONS = [
  {
    id: "app-01",
    jobId: "job-01",
    role: "Senior Full-Stack Engineer — Platform",
    company: "Linear",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&auto=format&fit=crop&q=80",
    location: "Remote",
    salary: "$165,000 - $195,000",
    stage: "interviewing", // saved, applied, interviewing, offered, rejected
    stageLabel: "Technical Screen",
    appliedDate: "Oct 08, 2026",
    lastUpdated: "Yesterday",
    nextAction: "System Architecture Deep-Dive with Staff Engineer on Friday 2:00 PM PST",
    matchScore: 96,
    notes: "Discussed local-first sync architecture with VP of Eng. Recommended brushing up on indexedDB synchronization.",
    contactPerson: "Marcus Brody (Talent Lead)"
  },
  {
    id: "app-02",
    jobId: "job-02",
    role: "Lead Frontend Architect — Design Systems",
    company: "Vercel",
    companyLogo: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=80&auto=format&fit=crop&q=80",
    location: "Hybrid (New York)",
    salary: "$185,000 - $220,000",
    stage: "offered",
    stageLabel: "Formal Offer Extended",
    appliedDate: "Sep 22, 2026",
    lastUpdated: "2 days ago",
    nextAction: "Review compensation package and equity vesting schedule by next Tuesday",
    matchScore: 92,
    notes: "Offer received: $195,000 base + 0.2% equity + $25,000 signing bonus. Hiring manager is highly enthusiastic.",
    contactPerson: "Elena Vance (VP Talent)"
  },
  {
    id: "app-03",
    jobId: "job-03",
    role: "Staff Distributed Systems Engineer",
    company: "Datadog",
    companyLogo: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=80&auto=format&fit=crop&q=80",
    location: "Boston, MA",
    salary: "$200,000 - $240,000",
    stage: "interviewing",
    stageLabel: "Virtual Onsite Loop",
    appliedDate: "Oct 01, 2026",
    lastUpdated: "3 days ago",
    nextAction: "Round 3 of 4: Distributed consensus & telemetry partition handling",
    matchScore: 88,
    notes: "Completed coding session with high marks. Preparing for distributed consensus questions.",
    contactPerson: "David Miller"
  },
  {
    id: "app-04",
    jobId: "job-04",
    role: "AI Product & Application Engineer",
    company: "Anthropic Ecosystems",
    companyLogo: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=80&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    salary: "$190,000 - $230,000",
    stage: "applied",
    stageLabel: "Resume Review",
    appliedDate: "Oct 12, 2026",
    lastUpdated: "3 days ago",
    nextAction: "Awaiting recruiter screening response (typically 3-5 business days)",
    matchScore: 94,
    notes: "Tailored resume with LLM agent orchestration and streaming tokens experience.",
    contactPerson: "Recruiting Ops Team"
  },
  {
    id: "app-05",
    jobId: "job-06",
    role: "Staff Product Engineer — Canvas",
    company: "Figma",
    companyLogo: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=80&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    salary: "$210,000 - $255,000",
    stage: "saved",
    stageLabel: "Saved for Review",
    appliedDate: "Not applied yet",
    lastUpdated: "5 days ago",
    nextAction: "Run AI Resume Tailoring tool against job spec before submitting application",
    matchScore: 89,
    notes: "Targeting referral via former colleague on the design platform squad.",
    contactPerson: "Direct Referral"
  },
  {
    id: "app-06",
    jobId: "job-05",
    role: "Senior Cloud Infrastructure Engineer",
    company: "Stripe",
    companyLogo: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=80&auto=format&fit=crop&q=80",
    location: "Seattle, WA",
    salary: "$175,000 - $210,000",
    stage: "rejected",
    stageLabel: "Role Filled Internally",
    appliedDate: "Sep 15, 2026",
    lastUpdated: "2 weeks ago",
    nextAction: "Keep connection active with recruiter for Q1 infrastructure openings",
    matchScore: 85,
    notes: "Positive feedback on distributed systems knowledge, but position closed due to internal transfer.",
    contactPerson: "Chloe Taylor"
  }
];

export const MOCK_RESUME_ANALYSIS_DEFAULT = {
  fileName: "Alex_Chen_Senior_FullStack_2026.pdf",
  fileSize: "142 KB",
  analyzedAt: "Oct 15, 2026, 10:30 AM",
  targetRole: "Senior / Staff Full-Stack Engineer",
  atsCompatibilityScore: 88,
  scoreBreakdown: [
    { name: "ATS Formatting", score: 95, status: "Excellent", description: "Standard single-column headings, machine-parseable fonts, no nested tables." },
    { name: "Quantified Impact", score: 78, status: "Needs Polish", description: "Several bullet points lack measurable percentage or monetary business outcomes." },
    { name: "Keyword Match", score: 92, status: "Strong", description: "Matches 34 of 38 high-priority tech stack terms for targeted senior requisitions." },
    { name: "Seniority Signals", score: 86, status: "Good", description: "Clear mentions of architectural ownership, cross-squad leadership, and mentoring." }
  ],
  radarData: [
    { subject: "Architecture", score: 92, benchmark: 80 },
    { subject: "Quantified Impact", score: 78, benchmark: 85 },
    { subject: "Keyword Density", score: 94, benchmark: 82 },
    { subject: "ATS Format", score: 96, benchmark: 90 },
    { subject: "Leadership", score: 84, benchmark: 75 },
    { subject: "Tech Breadth", score: 90, benchmark: 80 },
  ],
  detectedKeywords: [
    "React 18", "TypeScript", "Node.js", "GraphQL", "PostgreSQL", "AWS ECS", "Docker", "CI/CD", 
    "Distributed Systems", "RESTful APIs", "Microservices", "Tailwind CSS", "Redis", "Jest", "Webpack"
  ],
  missingKeywords: [
    { term: "Distributed Tracing", priority: "High", reason: "Found in 84% of Staff Job descriptions (e.g. OpenTelemetry)" },
    { term: "eBPF / Kernel Observability", priority: "Medium", reason: "Preferred for infrastructure-adjacent platform roles" },
    { term: "Kafka Partitioning", priority: "High", reason: "Key keyword for high-throughput message streaming requirements" },
    { term: "Terraform Modules", priority: "Medium", reason: "Signals end-to-end devops autonomy" }
  ],
  bulletImprovements: [
    {
      id: "bi-01",
      section: "Experience — Stripe",
      original: "Worked on the payments checkout frontend and improved loading time for customers.",
      optimized: "Architected asynchronous micro-frontend checkout pipeline in React 18 & Vite, reducing P99 page load latency by 42% (from 2.4s to 1.39s) for 4.2M daily merchant transactions.",
      impactGain: "+28% ATS Impact Score",
      rationale: "Replaced passive phrasing with action verb ('Architected'), exact technical tooling, and double-quantified business metrics."
    },
    {
      id: "bi-02",
      section: "Experience — Stripe",
      original: "Helped junior developers with code reviews and bug fixing on our team.",
      optimized: "Mentored 5 mid-level engineers through bi-weekly architectural RFC sessions and instituted strict TypeScript linting standards, reducing production defect regression rates by 31%.",
      impactGain: "+19% Seniority Signal",
      rationale: "Highlights structured mentorship frameworks and measurable quality engineering metrics."
    },
    {
      id: "bi-03",
      section: "Experience — Previous Role",
      original: "Responsible for managing AWS infrastructure and database backups.",
      optimized: "Engineered automated multi-region Terraform infrastructure and automated PostgreSQL failover pipelines, achieving 99.995% uptime and saving $74,000 in annual AWS idle cloud spend.",
      impactGain: "+34% DevOps Competency",
      rationale: "Demonstrates cost awareness, high availability SLA achievements, and explicit IaC tooling."
    }
  ],
  strengths: [
    "Clean chronological structure with clear promotion trajectory from Mid-level to Senior.",
    "Strong technical taxonomy covering frontend, distributed backends, and cloud DevOps.",
    "Zero parsing anomalies detected across standard ATS scanners (Workday, Greenhouse, Lever)."
  ],
  criticalFixes: [
    "Add an explicit 'Technical Highlights & Architecture' summary under each key position.",
    "Incorporate OpenTelemetry / distributed telemetry keywords in your platform engineering bullets.",
    "Shorten 3 excessively long narrative paragraphs into concise, metric-driven bullet points."
  ]
};

export const MOCK_CANDIDATES = [
  {
    id: "cand-01",
    name: "Alex Chen",
    title: "Senior Full-Stack & Systems Engineer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    location: "Seattle, WA",
    currentCompany: "Stripe",
    experienceYears: 6,
    education: "B.S. Computer Science, University of Washington",
    matchScore: 96,
    salaryExpectation: "$175,000 - $195,000",
    status: "Active / Interviewing",
    noticePeriod: "2 weeks",
    skills: ["React", "TypeScript", "Node.js", "Go", "PostgreSQL", "AWS", "GraphQL"],
    strengths: "Elite frontend systems architecture, strong distributed cache understanding, proven mentor.",
    weaknesses: "Less direct exposure to C++ WASM compilation than domain specialists.",
    evalScores: {
      coding: 95,
      architecture: 94,
      communication: 92,
      problemSolving: 96,
      culturalFit: 94
    }
  },
  {
    id: "cand-02",
    name: "Elena Rostova",
    title: "Staff Distributed Systems Engineer",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    location: "Austin, TX (Remote)",
    currentCompany: "Cloudflare",
    experienceYears: 9,
    education: "M.S. Distributed Computing, Georgia Tech",
    matchScore: 94,
    salaryExpectation: "$210,000 - $240,000",
    status: "Active Search",
    noticePeriod: "1 month",
    skills: ["Go", "Rust", "Kafka", "Kubernetes", "eBPF", "Raft", "Distributed Storage"],
    strengths: "World-class low-latency systems engineer, author of popular open-source Go telemetry libraries.",
    weaknesses: "Prefers strictly backend/infrastructure projects; no frontend interest.",
    evalScores: {
      coding: 98,
      architecture: 97,
      communication: 88,
      problemSolving: 98,
      culturalFit: 91
    }
  },
  {
    id: "cand-03",
    name: "Marcus Vance",
    title: "Lead Frontend Engineer & Design Systems",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    location: "San Francisco, CA",
    currentCompany: "Airbnb",
    experienceYears: 7,
    education: "B.S. Software Engineering, UC Berkeley",
    matchScore: 91,
    salaryExpectation: "$190,000 - $215,000",
    status: "Offer Stage elsewhere",
    noticePeriod: "Immediate",
    skills: ["React", "Next.js", "Tailwind CSS", "TypeScript", "Accessibility", "Design Tokens"],
    strengths: "Pioneer in design token automation, pixel-perfect designer-developer empathy.",
    weaknesses: "Moderate backend database scaling experience.",
    evalScores: {
      coding: 91,
      architecture: 89,
      communication: 96,
      problemSolving: 90,
      culturalFit: 95
    }
  },
  {
    id: "cand-04",
    name: "Priya Sharma",
    title: "AI/ML Solutions & Application Engineer",
    avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80",
    location: "New York, NY",
    currentCompany: "Scale AI",
    experienceYears: 5,
    education: "M.S. Artificial Intelligence, Carnegie Mellon",
    matchScore: 93,
    salaryExpectation: "$180,000 - $210,000",
    status: "Passive / Open to Right Offer",
    noticePeriod: "3 weeks",
    skills: ["Python", "PyTorch", "TypeScript", "Vector DBs", "RAG Pipelines", "FastAPI"],
    strengths: "Exceptional speed in deploying production-grade LLM retrieval-augmented generation pipelines.",
    weaknesses: "Relatively early career in formal team management.",
    evalScores: {
      coding: 93,
      architecture: 92,
      communication: 90,
      problemSolving: 94,
      culturalFit: 92
    }
  },
  {
    id: "cand-05",
    name: "Julian Rivera",
    title: "Senior DevOps & Cloud Security Architect",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    location: "Chicago, IL",
    currentCompany: "HashiCorp / IBM",
    experienceYears: 8,
    education: "B.S. Information Systems, Purdue",
    matchScore: 87,
    salaryExpectation: "$185,000 - $205,000",
    status: "Active Search",
    noticePeriod: "2 weeks",
    skills: ["AWS", "Terraform", "Kubernetes", "Vault", "Linux Internals", "Python"],
    strengths: "Deep security compliance mastery (SOC2 Type II, ISO 27001) and zero-trust mesh.",
    weaknesses: "Prefers infra provisioning over application-level feature development.",
    evalScores: {
      coding: 86,
      architecture: 95,
      communication: 89,
      problemSolving: 91,
      culturalFit: 88
    }
  }
];

export const MOCK_INTERVIEW_QUESTIONS = [
  {
    id: "q-01",
    role: "Full Stack / Frontend",
    category: "Technical Architecture",
    difficulty: "Hard",
    question: "How would you design a low-latency real-time collaborative document editor capable of handling intermittent offline states?",
    starContext: "Key topics: Operational Transformation (OT) vs Conflict-free Replicated Data Types (CRDTs), optimistic local updates, IndexedDB persistence, WebSocket back-pressure.",
    sampleAnswerPoints: [
      "Choose state-based CRDTs (e.g. Yjs or Automerge) over centralized OT to allow peer-to-peer or serverless sync.",
      "Store transactions immediately in client-side IndexedDB before sending over WebSocket.",
      "Implement exponential backoff reconnect logic with delta-state synchronization upon reconnection.",
      "Debounce network sync packets to avoid overwhelming mobile network radio states."
    ],
    aiEvaluationCriteria: [
      "Clarity of state-conflict resolution mechanism",
      "Offline cache partition strategy",
      "Network packet optimization and battery/memory considerations"
    ]
  },
  {
    id: "q-02",
    role: "Engineering Leadership",
    category: "Behavioral (STAR)",
    difficulty: "Medium",
    question: "Describe a situation where you had a strong technical disagreement with a Staff Architect or Product Director. How did you resolve it?",
    starContext: "STAR Framework: Situation, Task, Action (evidence-based compromise, prototype benchmarks), Result (shipping on time, team cohesion).",
    sampleAnswerPoints: [
      "Avoid emotional arguments; formulate hypotheses backed by quantifiable micro-benchmarks or telemetry data.",
      "Built a rapid 24-hour POC measuring memory allocation differences between both architectural approaches.",
      "Agreed on clear rollback criteria if the chosen implementation did not meet P99 latency SLAs.",
      "Fostered mutual trust through blameless post-implementation reviews."
    ],
    aiEvaluationCriteria: [
      "Evidence-based decision making",
      "Executive empathy and active listening",
      "Commitment to shared business outcomes over ego"
    ]
  },
  {
    id: "q-03",
    role: "Systems & Infrastructure",
    category: "System Design",
    difficulty: "Hard",
    question: "Design a globally distributed rate-limiting service supporting 500,000 requests per second with under 5ms latency overhead.",
    starContext: "Key topics: Token Bucket / Sliding Window algorithms, Redis cluster sharding vs Local in-memory caching with batch sync, GeoDNS.",
    sampleAnswerPoints: [
      "Use local in-memory sliding window counters on API edge nodes to handle 90% of requests without network hops.",
      "Synchronize aggregate tier usage asynchronously via Redis clusters with consistent hashing.",
      "Graceful degradation: in case of Redis partition failure, fail-open with local strict caps to prevent cascading outages."
    ],
    aiEvaluationCriteria: [
      "Understanding latency budget trade-offs",
      "Handling network partitions and edge failures",
      "Accurate memory sizing calculations"
    ]
  },
  {
    id: "q-04",
    role: "Full Stack / AI Applications",
    category: "Situational / AI Systems",
    difficulty: "Medium",
    question: "How do you mitigate non-deterministic hallucinations and streaming latency when integrating LLMs into user-facing SaaS workflows?",
    starContext: "Key topics: Retrieval-Augmented Generation (RAG) grounding, JSON schema constraints, Server-Sent Events (SSE), semantic caching.",
    sampleAnswerPoints: [
      "Constrain LLM output with structured grammar parsing (Pydantic / OpenAI JSON mode / Anthropic tool use).",
      "Implement hybrid lexical (BM25) and dense vector search (HNSW) to ensure high-fidelity context grounding.",
      "Stream tokens via SSE and render speculative UI skeletons to minimize perceived user wait times.",
      "Implement real-time guardrail classifiers to filter toxic or fabricated factual assertions."
    ],
    aiEvaluationCriteria: [
      "Strict schema enforcement knowledge",
      "Perceived latency optimization techniques",
      "Context retrieval quality evaluation"
    ]
  }
];

export const MOCK_CAREER_ROADMAP = {
  currentRole: "Senior Full-Stack Engineer",
  currentSalaryMedian: "$168,000",
  targetRole: "Staff Platform & Distributed AI Architect",
  targetSalaryMedian: "$245,000",
  estimatedTimeToAchieve: "8 — 14 Months",
  overallReadinessScore: 68,
  phases: [
    {
      id: "ph-01",
      number: "01",
      title: "Distributed Observability & Telemetry Deepening",
      status: "completed",
      progress: 100,
      duration: "Completed (2 mos)",
      skillsGained: ["OpenTelemetry", "Distributed Tracing", "eBPF Profiling", "Prometheus Metrics"],
      description: "Mastered distributed request correlation, span propagation across microservices, and kernel observability.",
      verifiedCredentials: "Certified Kubernetes Application Developer (CKAD) — Verified"
    },
    {
      id: "ph-02",
      number: "02",
      title: "High-Throughput Streaming & Event Sinks",
      status: "in-progress",
      progress: 70,
      duration: "Current Phase (6 weeks remaining)",
      skillsGained: ["Apache Kafka", "Schema Registry", "Dead Letter Queues", "Exactly-Once Semantics"],
      description: "Building production event stream architectures handling 100k+ events/sec with fault-tolerant checkpointing.",
      recommendedCourses: [
        { title: "Kafka Internals & High-Throughput Partitioning", provider: "Confluent Academy", hours: 14, rating: 4.9 },
        { title: "Designing Data-Intensive Applications", provider: "O'Reilly Masterclass", hours: 22, rating: 5.0 }
      ]
    },
    {
      id: "ph-03",
      number: "03",
      title: "Generative AI Infrastructure & Vector Scale",
      status: "upcoming",
      progress: 15,
      duration: "Upcoming (Q1 2027)",
      skillsGained: ["HNSW Indexing", "pgvector Optimization", "Agentic Tool Calling", "Model Quantization"],
      description: "Architecting self-hosted vector indices, low-latency semantic caching, and multi-agent coordination frameworks."
    },
    {
      id: "ph-04",
      number: "04",
      title: "Staff Technical Governance & RFC Leadership",
      status: "locked",
      progress: 0,
      duration: "Final Mile (Q2 2027)",
      skillsGained: ["Cross-Squad RFC Standards", "Cost Optimization ($1M+)", "Executive Sponsoring", "Tech Debt Triage"],
      description: "Leading architectural review boards, mentoring senior talent, and driving multi-year technical strategy."
    }
  ],
  salaryProgressionData: [
    { year: "2022 (Junior)", base: 95000, totalComp: 105000 },
    { year: "2023 (Mid-Level)", base: 125000, totalComp: 140000 },
    { year: "2024 (Senior I)", base: 148000, totalComp: 172000 },
    { year: "2025 (Senior II)", base: 168000, totalComp: 202000 },
    { year: "2026 (Current)", base: 178000, totalComp: 225000 },
    { year: "2027 (Staff Target)", base: 215000, totalComp: 285000, projected: true },
    { year: "2028 (Principal)", base: 245000, totalComp: 340000, projected: true }
  ],
  skillGaps: [
    { skill: "Distributed Consensus (Raft)", current: 40, required: 85, importance: "Critical" },
    { skill: "Vector Database Indexing", current: 55, required: 90, importance: "High" },
    { skill: "Cross-Squad Architecture RFCs", current: 65, required: 95, importance: "Critical" },
    { skill: "Cost & FinOps Governance", current: 50, required: 80, importance: "Medium" }
  ]
};

export const MOCK_RECRUITER_STATS = {
  activeJobs: 8,
  totalApplicants: 486,
  interviewsScheduledThisWeek: 18,
  avgTimeToHireDays: 24,
  offerAcceptanceRate: 88.5,
  funnelData: [
    { stage: "Sourced / Applied", candidates: 486, fill: "#6366f1" },
    { stage: "AI Screen Passed", candidates: 248, fill: "#4f46e5" },
    { stage: "Technical Screen", candidates: 84, fill: "#4338ca" },
    { stage: "Virtual Onsite", candidates: 28, fill: "#3730a3" },
    { stage: "Offer Stage", candidates: 12, fill: "#312e81" },
    { stage: "Hired", candidates: 9, fill: "#16a34a" }
  ],
  recentRequisitions: [
    { id: "req-01", title: "Senior Full-Stack Engineer — Platform", department: "Core Platform", applicants: 38, matched: 14, daysOpen: 6, status: "Active" },
    { id: "req-02", title: "Lead Frontend Architect — Design Systems", department: "Developer Experience", applicants: 64, matched: 22, daysOpen: 12, status: "Urgent" },
    { id: "req-03", title: "Staff Distributed Systems Engineer", department: "Data Infrastructure", applicants: 29, matched: 8, daysOpen: 19, status: "Active" },
    { id: "req-04", title: "AI Product & Application Engineer", department: "Applied Intelligence", applicants: 52, matched: 19, daysOpen: 4, status: "Active" }
  ]
};

export const MOCK_ADMIN_METRICS = {
  activeUsersMonthly: "38,420",
  activeUsersGrowth: "+18.4% MoM",
  totalResumesAnalyzed: "248,910",
  interviewSimulationsCompleted: "42,670",
  systemUptime: "99.992%",
  avgAiLatencyMs: 238,
  tokenUsageData: [
    { date: "Oct 02", tokens: 185000, queries: 1240 },
    { date: "Oct 04", tokens: 240000, queries: 1560 },
    { date: "Oct 06", tokens: 210000, queries: 1420 },
    { date: "Oct 08", tokens: 320000, queries: 2180 },
    { date: "Oct 10", tokens: 395000, queries: 2790 },
    { date: "Oct 12", tokens: 460000, queries: 3120 },
    { date: "Oct 14", tokens: 512000, queries: 3540 }
  ],
  auditLogs: [
    { id: "log-101", timestamp: "Today, 10:41 AM", actor: "sarah.jenkins@apexscale.demo", action: "Exported Candidate Shortlist", target: "8 candidates (Req-02)", status: "Success", ip: "192.0.2.45" },
    { id: "log-102", timestamp: "Today, 10:22 AM", actor: "alex.chen@example.com", action: "Resume Re-scored", target: "Alex_Chen_Senior_FullStack.pdf", status: "Success", ip: "198.51.100.12" },
    { id: "log-103", timestamp: "Today, 09:55 AM", actor: "System Worker 04", action: "Automated Daily ATS Benchmark Sync", target: "Greenhouse / Lever connectors", status: "Success", ip: "Internal Mesh" },
    { id: "log-104", timestamp: "Today, 09:12 AM", actor: "admin@careeriq.demo", action: "Feature Flag Update", target: "DeepSeek V3 Resume Parser (Staging)", status: "Success", ip: "203.0.113.8" }
  ],
  featureFlags: [
    { key: "deepseek_v3_ats_engine", name: "DeepSeek-V3 Enhanced Semantic Resume Parser", enabled: true, environment: "Production", rollout: 100 },
    { key: "realtime_voice_mock_interview", name: "Real-Time WebSocket Audio Mock Interview", enabled: true, environment: "Production", rollout: 80 },
    { key: "automated_headhunting_agent", name: "Autonomous Sourcing & Inbound Matching Agent", enabled: false, environment: "Beta Preview", rollout: 25 },
    { key: "ats_workday_bidirectional_sync", name: "Workday Enterprise Direct Bi-Directional Webhooks", enabled: true, environment: "Production", rollout: 100 }
  ]
};

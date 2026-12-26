export const profile = {
  name: 'Ayush Raj',
  title: 'Senior Software Engineer I',
  focus: 'Full Stack & Agentic AI',
  tagline: 'Building Scalable AI-Powered Systems',
  description: '5+ years building production full-stack and AI systems: RAG pipelines, LLM-powered agents and MCP servers, with .NET, Python/FastAPI, Angular, AWS and Azure.',
  summary: 'Senior Software Engineer with 5+ years of experience building scalable full-stack and AI systems for production.',
  email: 'ayushrajmathur@gmail.com',
  phone: '+91 7781916061',
  linkedin: 'https://www.linkedin.com/in/ayuRaj',
  location: 'Bangalore, India',
};

export type Highlight = { title: string; text: string; tags: string[] };
export type Job = { company: string; role: string; dates: string; intro: string; highlights: Highlight[]; alsoTitle: string; alsoDid: string[] };

export const jobs = {
  lexisnexis: {
    company: 'LexisNexis Legal & Professional',
    role: 'Senior Software Engineer I',
    dates: 'Oct 2023 – Present',
    intro: 'Building AI-powered features for Nexis+ AI, and the infrastructure behind them.',
    highlights: [
      { title: 'Nexis+ AI features', text: 'Delivered AI-powered search, source citation and entitlement-aware content visibility, improving content discoverability and user engagement.', tags: ['Nexis+ AI', 'Search', 'Full stack'] },
      { title: 'RAG pipeline', text: 'Designed and implemented AI-powered question answering: source data retrieval, document processing, embedding generation, relevant-context retrieval and LLM-based answer generation, delivering grounded responses from enterprise content.', tags: ['RAG', 'Embeddings', 'LLMs'] },
      { title: 'LLM-driven workflow agents', text: 'Developed agents for a workflow builder that execute complex multi-step workflows by integrating with external tools such as Copilot.', tags: ['AI agents', 'Tools'] },
      { title: 'MCP servers & AI services', text: 'Built MCP servers with FastMCP so LLM applications and agents can discover and invoke custom tools, plus FastAPI/FastMCP backend services that orchestrate LLM processing pipelines.', tags: ['FastMCP', 'FastAPI', 'Python'] },
      { title: 'Triton inference slot management', text: 'Architected a Redis-backed slot management system for Triton inference workloads, optimizing GPU utilization and cutting response latency from seconds to sub-second (~80% improvement) under high concurrency.', tags: ['Triton', 'Redis', 'GPU'] },
      { title: 'Dynamic scaling', text: 'Designed and evaluated scaling strategies using Auto Scaling Groups to handle variable AI workloads, improving scalability and cost efficiency during peak traffic.', tags: ['AWS', 'Auto Scaling'] },
    ],
    alsoTitle: 'Leadership & Collaboration',
    alsoDid: [
      'Resolved critical cross-team production issues with global teams, keeping systems stable and delivery smooth.',
      'Onboarded and mentored new team members, helping them ramp up quickly and improving team productivity.',
    ],
  },
  abhs: {
    company: 'Advanced Business & Healthcare Solutions',
    role: 'Software Engineer',
    dates: 'Jan 2021 – Sep 2023',
    intro: 'Building and modernizing the CarpeDiem time-recording platform.',
    highlights: [
      { title: 'CarpeDiem platform', text: 'Developed and enhanced the time-recording platform using Angular, .NET and SQL Server, improving revenue tracking and billing efficiency.', tags: ['Angular', '.NET', 'SQL Server'] },
      { title: 'WorkGroup module', text: 'Designed and implemented role-based collaboration and data sharing across users.', tags: ['Feature design'] },
      { title: '.NET 6 migration', text: 'Migrated the application from .NET Core 3.1 to .NET 6, improving performance and maintainability.', tags: ['.NET 6'] },
      { title: 'Delivery pipelines', text: 'Built and improved CI/CD pipelines and deployed with Azure App Services, increasing deployment reliability.', tags: ['Azure', 'CI/CD'] },
    ],
    alsoTitle: 'Quality & Performance',
    alsoDid: ['Maintained 90%+ test coverage with TDD and optimized multiple modules to reduce response time.'],
  },
} satisfies Record<string, Job>;

export const skills = [
  { group: 'Languages', items: ['C#', 'Python', 'SQL', 'TypeScript'] },
  { group: 'Backend & frontend', items: ['.NET Core / .NET 6+', 'REST APIs', 'FastAPI', 'Angular', 'HTML', 'CSS'] },
  { group: 'GenAI', items: ['RAG pipelines', 'LLM integration', 'Prompt engineering', 'AI agents', 'MCP', 'LiteLLM'] },
  { group: 'Cloud & DevOps', items: ['AWS', 'Azure', 'CI/CD', 'Docker'] },
  { group: 'Data & observability', items: ['SQL Server', 'Redis', 'Splunk', 'Coralogix', 'Git'] },
  { group: 'Concepts', items: ['System design', 'Distributed systems', 'Performance optimization'] },
];

export const awards = [
  { title: 'Above and Beyond', count: '2×', detail: 'Exceptional contributions, production issue resolution and cross-team impact.' },
  { title: 'Act with Agility', count: '2×', detail: 'Debugging complex production issues and improving the Triton inference system and observability.' },
  { title: 'Collaborate to Deliver', count: '2×', detail: 'Contributions to RAG-based solutions and the micro-frontend implementation in Nexis+ AI.' },
  { title: 'Spot Award', count: '', detail: 'Performance optimization and system improvements.' },
];

export const education = {
  degree: 'B.E. in Computer Science',
  school: 'Nitte Meenakshi Institute of Technology',
  years: '2017 – 2021',
  grade: 'CGPA 9.48 / 10',
};

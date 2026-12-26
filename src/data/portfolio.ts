export const experience = [
  {
    company: 'LexisNexis Legal & Professional',
    role: 'Senior Software Engineer I',
    dates: 'Oct 2023 – Present',
    details: [
      'Delivered AI-powered search, source citations, and entitlement-aware content visibility for Nexis+ AI.',
      'Designed a RAG pipeline for grounded question answering over enterprise content.',
      'Built LLM-driven workflow agents and FastMCP servers that expose tools to AI applications.',
      'Architected Redis-backed slot management for Triton inference workloads, reducing response latency by approximately 80% under high concurrency.',
      'Evaluated Auto Scaling Group strategies, resolved production issues, and mentored teammates.',
    ],
  },
  {
    company: 'Advanced Business & Healthcare Solutions',
    role: 'Software Engineer',
    dates: 'Jan 2021 – Sep 2023',
    details: [
      'Developed the CarpeDiem time-recording platform with Angular, .NET and SQL Server.',
      'Built the WorkGroup module for role-based collaboration and data sharing.',
      'Migrated the application from .NET Core 3.1 to .NET 6 and improved Azure deployment pipelines.',
      'Maintained over 90% test coverage using test-driven development.',
    ],
  },
];

export const projects = [
  {
    name: 'Triton inference optimization',
    summary: 'Making GPU-backed inference more responsive under high concurrency.',
    details: 'Architected a Redis-backed slot management system for Triton workloads to improve GPU utilization. Response latency fell from seconds to sub-second, an improvement of approximately 80% under high concurrency.',
    technologies: 'Triton · Redis · Distributed systems',
  },
  {
    name: 'Enterprise RAG pipeline',
    summary: 'Grounded question answering over enterprise content.',
    details: 'Designed and implemented a pipeline combining source retrieval, document processing, embedding generation, relevant-context retrieval, and LLM-based answer generation.',
    technologies: 'RAG · LLMs · Embeddings · Python',
  },
  {
    name: 'AI agents & MCP',
    summary: 'Connecting AI-driven workflows to tools and external capabilities.',
    details: 'Developed LLM-driven agents for a workflow builder and FastMCP servers that expose custom tools through standardized interfaces.',
    technologies: 'AI agents · FastMCP · FastAPI',
  },
  {
    name: 'CarpeDiem platform',
    summary: 'Building and modernizing a full-stack time-recording product.',
    details: 'Developed collaboration functionality, helped migrate the application to .NET 6, and improved CI/CD and Azure App Services deployments.',
    technologies: 'Angular · .NET · SQL Server · Azure',
  },
];

export const skills = [
  { category: 'Backend', items: ['C#', '.NET', 'Python', 'FastAPI', 'REST APIs'] },
  { category: 'Frontend', items: ['Angular', 'TypeScript', 'HTML', 'CSS'] },
  { category: 'AI engineering', items: ['RAG', 'LLM integration', 'AI agents', 'MCP', 'LiteLLM', 'Prompt engineering'] },
  { category: 'Cloud & data', items: ['AWS', 'Azure', 'Docker', 'CI/CD', 'SQL Server', 'Redis'] },
  { category: 'Architecture & tools', items: ['Distributed systems', 'System design', 'Performance optimization', 'Splunk', 'Coralogix', 'Git'] },
];

export const awards = [
  { title: 'Above and Beyond', count: '2×', detail: 'Recognized for exceptional contributions, production issue resolution, and cross-team impact.' },
  { title: 'Act with Agility', count: '2×', detail: 'Recognized for production debugging and improvements to Triton inference and observability.' },
  { title: 'Collaborate to Deliver', count: '2×', detail: 'Recognized for RAG solutions and micro-frontend implementation in Nexis+ AI.' },
  { title: 'Spot Award', count: '', detail: 'Recognized for performance optimization and system improvements.' },
];
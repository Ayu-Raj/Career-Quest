export const stories = [
  {
    id: 'foundations', floor: '01', title: 'The foundations', label: 'FULL-STACK ENGINEERING',
    heading: 'Good systems start with people.',
    intro: 'Before AI agents and inference workloads, there was a deceptively simple question: how do you make everyday software work better for the people using it?',
    paragraphs: [
      'At Advanced Business & Healthcare Solutions, I worked on CarpeDiem, a time-recording platform built with Angular, .NET and SQL Server. I helped build a WorkGroup module for role-based collaboration and sharing.',
      'I also helped modernize the application from .NET Core 3.1 to .NET 6, improve delivery pipelines, and maintain over 90% test coverage through test-driven development.',
    ],
    tags: ['Angular', '.NET', 'SQL Server', 'Azure', 'TDD'],
    note: 'SOFTWARE ENGINEER  /  2021 — 2023',
  },
  {
    id: 'experience', floor: '02', title: 'The experience', label: 'PRODUCTS WITH PURPOSE',
    heading: 'Making complex information feel accessible.',
    intro: 'Enterprise content is only useful when people can find it, trust it, and actually put it to work.',
    paragraphs: [
      'At LexisNexis Legal & Professional, I delivered features for Nexis+ AI, including AI-powered search, source citations and entitlement-aware content visibility.',
      'The work brings together product thinking, distributed services and collaboration across teams to turn complicated content workflows into useful experiences.',
    ],
    tags: ['Nexis+ AI', 'Search', 'Citations', 'Full stack'],
    note: 'SENIOR SOFTWARE ENGINEER I  /  2023 — PRESENT',
  },
  {
    id: 'intelligence', floor: '03', title: 'The intelligence', label: 'AI THAT CONNECTS',
    heading: 'Give AI the right context.',
    intro: 'A useful answer needs more than a clever model. It needs the right information, available at the right moment.',
    paragraphs: [
      'I designed a RAG pipeline that connects enterprise content retrieval, document processing, embeddings and LLM-based answer generation to produce grounded responses.',
      'I also developed LLM-driven workflow agents and FastMCP servers, connecting AI applications with external tools and capabilities.',
    ],
    tags: ['RAG', 'LLMs', 'AI agents', 'FastMCP', 'Python'],
    note: 'APPLIED AI  /  LEXISNEXIS',
  },
  {
    id: 'scale', floor: '04', title: 'The bigger picture', label: 'SYSTEMS THAT SCALE',
    heading: 'The details behind the speed.',
    intro: 'The most interesting systems work often happens where application design meets the constraints of the real world.',
    paragraphs: [
      'I architected Redis-backed slot management for Triton inference workloads, improving GPU utilization and reducing response latency from seconds to sub-second under high concurrency, an improvement of approximately 80%.',
      'Along the way I have worked on scaling strategies, production reliability and mentoring, and received Above and Beyond, Act with Agility, Collaborate to Deliver and Spot awards. My foundation is a B.E. in Computer Science from Nitte Meenakshi Institute of Technology.',
    ],
    tags: ['Triton', 'Redis', 'AWS', 'Distributed systems', 'Performance'],
    note: 'INFRASTRUCTURE  /  CONTINUOUS LEARNING',
  },
] as const;

export type Story = (typeof stories)[number];
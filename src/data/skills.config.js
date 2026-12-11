/**
 * @file skills.config.js
 * @module data/skills.config
 * @summary Curated skills for the Skills section, grouped for recruiter scanning.
 * @enterprise The groups follow the skills block of the CV, which is the
 * source of truth for what is listed. Languages come first, then backend,
 * the target role; the KI/AI group is placed next to surface the RAG work
 * early, then cloud (the AWS course at IBB and the DVA-C03 preparation),
 * frontend, DevOps, databases, and methods, documentation and SAP.
 * Labels are technology names (not translated); group titles and
 * descriptions resolve through i18n keys so the same data drives both
 * locales. Consumed exclusively by src/components/Skills/Skills.jsx.
 *
 * @typedef {Object} SkillGroup
 * @property {string} id        Stable id.
 * @property {string} titleKey  i18n key for the group heading.
 * @property {string[]} items   Technology labels shown as chips.
 * @property {string} descKey   i18n key for the one-line group description.
 */

/** @type {SkillGroup[]} */
const skillGroups = [
  {
    id: 'languages',
    titleKey: 'skillsSection.languages',
    descKey: 'skillsSection.languagesDesc',
    items: ['Java 21', 'TypeScript', 'JavaScript', 'SQL', 'HTML', 'CSS', 'Python (basics)'],
  },
  {
    id: 'backend',
    titleKey: 'skillsSection.backend',
    descKey: 'skillsSection.backendDesc',
    items: ['Spring Boot 4', 'Spring Modulith', 'Spring Security', 'Spring Data JPA', 'Hibernate / JPA', 'Keycloak / OAuth2 / JWT', 'REST APIs', 'OpenAPI / Swagger', 'Flyway', 'Microservices', 'Design Patterns', 'SOLID', 'Clean Code', 'Exception Handling', 'Caching', 'Multithreading / Concurrency'],
  },
  {
    id: 'ai',
    titleKey: 'skillsSection.ai',
    descKey: 'skillsSection.aiDesc',
    items: ['RAG (Retrieval-Augmented Generation)', 'Vector search (pgvector)', 'Embeddings', 'LLM APIs (IONOS AI, OpenAI-compatible)'],
  },
  {
    id: 'cloud',
    titleKey: 'skillsSection.cloud',
    descKey: 'skillsSection.cloudDesc',
    items: ['Lambda', 'EC2', 'S3', 'DynamoDB', 'API Gateway', 'CloudWatch', 'Route 53'],
  },
  {
    id: 'frontend',
    titleKey: 'skillsSection.frontend',
    descKey: 'skillsSection.frontendDesc',
    items: ['Angular 22', 'React 19', 'Angular Material', 'Material UI', 'Tailwind', 'RxJS', 'i18next / ngx-translate', 'ECharts', 'Chart.js'],
  },
  {
    id: 'devops',
    titleKey: 'skillsSection.devops',
    descKey: 'skillsSection.devopsDesc',
    items: ['Git', 'Docker', 'Docker Compose', 'Nginx', 'GitHub Actions (CI/CD)', 'Trivy', 'Maven', 'Vite', 'JUnit 5', 'Mockito', 'Testcontainers', 'Vitest', 'Playwright', 'JaCoCo', 'Postman', 'Linux (command line)', 'IntelliJ IDEA', 'GitHub Copilot'],
  },
  {
    id: 'databases',
    titleKey: 'skillsSection.databases',
    descKey: 'skillsSection.databasesDesc',
    items: ['PostgreSQL', 'pgvector', 'Oracle Autonomous DB', 'JDBC'],
  },
  {
    id: 'methods',
    titleKey: 'skillsSection.methods',
    descKey: 'skillsSection.methodsDesc',
    items: ['arc42', 'Architecture Decision Records (ADR)', 'OpenAPI / Redoc', 'TypeDoc', 'Agile / Kanban', 'Ticket-based development', 'Feature branches', 'Pull request reviews', 'Unit and integration testing', 'SAP MM (user level)'],
  },
];

export default skillGroups;

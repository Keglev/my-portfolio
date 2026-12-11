/**
 * @file skills.config.js
 * @module data/skills.config
 * @summary Curated skills for the Skills section, grouped for recruiter scanning.
 * @enterprise Backend-first ordering is deliberate -- it's the target role,
 * so it needs to be seen first, with the KI/AI group placed second to
 * surface the RAG work early, then cloud (AWS DVA-C03 preparation plus AI integration
 * via Amazon Bedrock and Kiro),
 * frontend, DevOps, and databases.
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
    id: 'backend',
    titleKey: 'skillsSection.backend',
    descKey: 'skillsSection.backendDesc',
    items: ['Java 21', 'Spring Boot 4', 'Spring Modulith', 'Spring Security', 'Keycloak / OAuth2 / JWT', 'Hibernate / JPA', 'REST APIs', 'OpenAPI / Swagger', 'Flyway'],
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
    items: ['Lambda', 'API Gateway', 'DynamoDB', 'S3', 'IAM', 'CloudFormation / SAM', 'CloudWatch', 'Amazon Bedrock', 'AI-assisted development', 'Kiro'],
  },
  {
    id: 'frontend',
    titleKey: 'skillsSection.frontend',
    descKey: 'skillsSection.frontendDesc',
    items: ['Angular 22', 'React', 'TypeScript', 'JavaScript', 'Angular Material', 'Material UI', 'RxJS', 'i18next / ngx-translate', 'ECharts'],
  },
  {
    id: 'devops',
    titleKey: 'skillsSection.devops',
    descKey: 'skillsSection.devopsDesc',
    items: ['Docker', 'Docker Compose', 'Nginx', 'GitHub Actions (CI/CD)', 'Trivy', 'Maven', 'Vite', 'JUnit 5', 'Mockito', 'Testcontainers', 'Vitest', 'Playwright', 'JaCoCo'],
  },
  {
    id: 'databases',
    titleKey: 'skillsSection.databases',
    descKey: 'skillsSection.databasesDesc',
    items: ['PostgreSQL', 'pgvector', 'Oracle Autonomous DB', 'SQL', 'JDBC'],
  },
];

export default skillGroups;

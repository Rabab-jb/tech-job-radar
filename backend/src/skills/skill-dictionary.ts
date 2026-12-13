export type SkillCategory =
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'DevOps & Cloud'
  | 'Testing'
  | 'Data & BI'
  | 'Architecture'
  | 'Methodology';

export interface SkillDefinition {
  name: string;
  category: SkillCategory;
  /** Lowercase aliases that identify the skill in free text. */
  aliases: string[];
}

export const SKILLS: SkillDefinition[] = [
  // Frontend
  { name: 'Angular', category: 'Frontend', aliases: ['angular', 'angularjs'] },
  { name: 'React', category: 'Frontend', aliases: ['react', 'reactjs', 'react.js'] },
  { name: 'Vue', category: 'Frontend', aliases: ['vue', 'vuejs', 'vue.js'] },
  { name: 'TypeScript', category: 'Frontend', aliases: ['typescript'] },
  { name: 'JavaScript', category: 'Frontend', aliases: ['javascript', 'ecmascript'] },
  { name: 'RxJS', category: 'Frontend', aliases: ['rxjs'] },
  { name: 'NgRx', category: 'Frontend', aliases: ['ngrx'] },
  { name: 'Angular Material', category: 'Frontend', aliases: ['angular material'] },
  { name: 'PrimeNG', category: 'Frontend', aliases: ['primeng'] },
  { name: 'HTML/CSS', category: 'Frontend', aliases: ['html', 'html5', 'css', 'css3', 'scss', 'sass'] },
  // Backend
  { name: 'Node.js', category: 'Backend', aliases: ['node.js', 'nodejs', 'node js'] },
  { name: 'NestJS', category: 'Backend', aliases: ['nestjs', 'nest.js'] },
  { name: 'Express', category: 'Backend', aliases: ['express', 'expressjs', 'express.js'] },
  { name: 'Java', category: 'Backend', aliases: ['java'] },
  { name: 'Spring Boot', category: 'Backend', aliases: ['spring boot', 'springboot', 'spring'] },
  { name: '.NET', category: 'Backend', aliases: ['.net', 'dotnet', 'asp.net'] },
  { name: 'C#', category: 'Backend', aliases: ['c#'] },
  { name: 'Python', category: 'Backend', aliases: ['python', 'django', 'fastapi', 'flask'] },
  { name: 'PHP', category: 'Backend', aliases: ['php', 'laravel', 'symfony'] },
  { name: 'Go', category: 'Backend', aliases: ['golang'] },
  // Databases
  { name: 'SQL', category: 'Databases', aliases: ['sql', 't-sql', 'pl/sql'] },
  { name: 'PostgreSQL', category: 'Databases', aliases: ['postgresql', 'postgres'] },
  { name: 'MySQL', category: 'Databases', aliases: ['mysql', 'mariadb'] },
  { name: 'Oracle', category: 'Databases', aliases: ['oracle'] },
  { name: 'SQL Server', category: 'Databases', aliases: ['sql server', 'sqlserver', 'mssql'] },
  { name: 'MongoDB', category: 'Databases', aliases: ['mongodb', 'mongo'] },
  { name: 'Redis', category: 'Databases', aliases: ['redis'] },
  { name: 'Elasticsearch', category: 'Databases', aliases: ['elasticsearch', 'elastic search'] },
  { name: 'ClickHouse', category: 'Databases', aliases: ['clickhouse'] },
  // DevOps & Cloud
  { name: 'Git', category: 'DevOps & Cloud', aliases: ['git', 'github', 'gitlab', 'bitbucket'] },
  { name: 'Docker', category: 'DevOps & Cloud', aliases: ['docker', 'contenedores', 'containers'] },
  { name: 'Kubernetes', category: 'DevOps & Cloud', aliases: ['kubernetes', 'k8s', 'openshift'] },
  { name: 'CI/CD', category: 'DevOps & Cloud', aliases: ['ci/cd', 'cicd', 'ci-cd', 'integración continua', 'continuous integration'] },
  { name: 'Jenkins', category: 'DevOps & Cloud', aliases: ['jenkins'] },
  { name: 'GitHub Actions', category: 'DevOps & Cloud', aliases: ['github actions'] },
  { name: 'Terraform', category: 'DevOps & Cloud', aliases: ['terraform'] },
  { name: 'Ansible', category: 'DevOps & Cloud', aliases: ['ansible'] },
  { name: 'AWS', category: 'DevOps & Cloud', aliases: ['aws', 'amazon web services'] },
  { name: 'Azure', category: 'DevOps & Cloud', aliases: ['azure'] },
  { name: 'GCP', category: 'DevOps & Cloud', aliases: ['gcp', 'google cloud'] },
  { name: 'Linux', category: 'DevOps & Cloud', aliases: ['linux'] },
  // Testing
  { name: 'Jest', category: 'Testing', aliases: ['jest'] },
  { name: 'Jasmine/Karma', category: 'Testing', aliases: ['jasmine', 'karma'] },
  { name: 'JUnit', category: 'Testing', aliases: ['junit', 'mockito'] },
  { name: 'Cypress', category: 'Testing', aliases: ['cypress'] },
  { name: 'Playwright', category: 'Testing', aliases: ['playwright'] },
  { name: 'Testing', category: 'Testing', aliases: ['tdd', 'pruebas unitarias', 'unit testing', 'tests automáticos', 'pruebas automáticas', 'testing automatizado'] },
  // Data & BI
  { name: 'Power BI', category: 'Data & BI', aliases: ['power bi', 'powerbi'] },
  { name: 'Tableau', category: 'Data & BI', aliases: ['tableau'] },
  { name: 'ETL', category: 'Data & BI', aliases: ['etl', 'elt'] },
  { name: 'Data Warehouse', category: 'Data & BI', aliases: ['data warehouse', 'datawarehouse', 'dwh', 'snowflake', 'bigquery'] },
  { name: 'Business Intelligence', category: 'Data & BI', aliases: ['business intelligence', 'bi', 'dashboards', 'dashboard', 'kpi', 'kpis'] },
  // Architecture
  { name: 'REST APIs', category: 'Architecture', aliases: ['rest', 'restful', 'api rest', 'apis rest', 'rest api', 'rest apis'] },
  { name: 'GraphQL', category: 'Architecture', aliases: ['graphql'] },
  { name: 'Microservices', category: 'Architecture', aliases: ['microservicios', 'microservices', 'microservicio'] },
  { name: 'Kafka', category: 'Architecture', aliases: ['kafka'] },
  { name: 'RabbitMQ', category: 'Architecture', aliases: ['rabbitmq'] },
  { name: 'Event-driven', category: 'Architecture', aliases: ['event-driven', 'event driven', 'eventos', 'mensajería'] },
  // Methodology
  { name: 'Scrum', category: 'Methodology', aliases: ['scrum'] },
  { name: 'Agile', category: 'Methodology', aliases: ['agile', 'ágil', 'agiles', 'ágiles', 'kanban', 'safe'] },
];

export const SKILL_NAMES = SKILLS.map((s) => s.name);

export function categoryOf(skillName: string): SkillCategory | undefined {
  return SKILLS.find((s) => s.name === skillName)?.category;
}

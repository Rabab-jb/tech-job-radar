import { extractSkills, inferRole, inferSeniority, inferWorkMode } from './skill-extractor';

describe('extractSkills', () => {
  it('detects common skills regardless of case', () => {
    const skills = extractSkills('Buscamos experiencia en ANGULAR, typescript y Spring Boot');
    expect(skills).toEqual(expect.arrayContaining(['Angular', 'TypeScript', 'Spring Boot']));
  });

  it('does not confuse Java with JavaScript', () => {
    expect(extractSkills('Sólido conocimiento de JavaScript')).toEqual(['JavaScript']);
    expect(extractSkills('Java 17 y Spring Boot')).toEqual(expect.arrayContaining(['Java', 'Spring Boot']));
    expect(extractSkills('Java 17 y Spring Boot')).not.toContain('JavaScript');
  });

  it('keeps SQL separate from PostgreSQL and MySQL', () => {
    expect(extractSkills('PostgreSQL')).toEqual(['PostgreSQL']);
    expect(extractSkills('MySQL')).toEqual(['MySQL']);
    expect(extractSkills('Consultas SQL')).toEqual(['SQL']);
  });

  it('handles tokens with symbols such as C#, .NET, Node.js and CI/CD', () => {
    const skills = extractSkills('Backend en C# y .NET Core. Frontend con Node.js. Pipelines CI/CD.');
    expect(skills).toEqual(expect.arrayContaining(['C#', '.NET', 'Node.js', 'CI/CD']));
  });

  it('matches Spanish variants', () => {
    const skills = extractSkills('Arquitectura de microservicios, metodologías ágiles y pruebas automáticas');
    expect(skills).toEqual(expect.arrayContaining(['Microservices', 'Agile', 'Testing']));
  });

  it('does not match short aliases inside other words', () => {
    expect(extractSkills('Trabajarás con Google Analytics y bibliografía')).toEqual([]);
  });

  it('returns an empty list for empty text', () => {
    expect(extractSkills('')).toEqual([]);
  });
});

describe('inferRole', () => {
  it.each([
    ['Full Stack Developer (Java y Angular)', 'fullstack'],
    ['Desarrollador Fullstack', 'fullstack'],
    ['Frontend Developer', 'frontend'],
    ['Angular Developer', 'frontend'],
    ['Backend Engineer Node.js', 'backend'],
    ['BI Developer', 'bi'],
    ['Analista de Datos', 'bi'],
    ['Software Engineer', 'software'],
    ['Chef de cocina', 'other'],
  ])('classifies "%s" as %s', (title, role) => {
    expect(inferRole(title)).toBe(role);
  });
});

describe('inferSeniority and inferWorkMode', () => {
  it('detects seniority from the text', () => {
    expect(inferSeniority('Senior Full Stack Developer')).toBe('senior');
    expect(inferSeniority('Programador/a Full Stack - Junior')).toBe('junior');
    expect(inferSeniority('Tech Lead Frontend')).toBe('lead');
    expect(inferSeniority('Desarrollador Angular')).toBe('mid');
  });

  it('detects the work mode from the text', () => {
    expect(inferWorkMode('Modalidad híbrida en Madrid')).toBe('hybrid');
    expect(inferWorkMode('Trabajo 100% remoto')).toBe('remote');
    expect(inferWorkMode('Puesto presencial')).toBe('onsite');
    expect(inferWorkMode('Contrato indefinido')).toBe('unspecified');
  });
});

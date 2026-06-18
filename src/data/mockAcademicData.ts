import { Subject, Badge, EducationLevel } from '../types';

export const DEFAULT_BADGES: Badge[] = [
  {
    id: 'first_topic',
    title: 'First Step',
    description: 'Add your first study topic to Stud Pal.',
    iconName: 'BookOpen',
    xpReward: 100,
    requirementType: 'add_topic',
    requirementValue: 1,
  },
  {
    id: 'streak_3',
    title: 'Consistency Star',
    description: 'Maintain a 3-day continuous revision streak.',
    iconName: 'Flame',
    xpReward: 250,
    requirementType: 'streak',
    requirementValue: 3,
  },
  {
    id: 'master_1',
    title: 'Topic Slayer',
    description: 'Successfully transition any topic to "Mastered" status.',
    iconName: 'Award',
    xpReward: 300,
    requirementType: 'master_topic',
    requirementValue: 1,
  },
  {
    id: 'master_10',
    title: 'Grand Academician',
    description: 'Achieve 10 completely mastered topics.',
    iconName: 'GraduationCap',
    xpReward: 1000,
    requirementType: 'master_topic',
    requirementValue: 10,
  },
  {
    id: 'readiness_80',
    title: 'Exam Ready',
    description: 'Reach over 80% readiness score in any core subject.',
    iconName: 'TrendingUp',
    xpReward: 500,
    requirementType: 'readiness',
    requirementValue: 80,
  },
  {
    id: 'streak_7',
    title: 'Unstoppable Mind',
    description: 'Achieve a 7-day continuous study stream.',
    iconName: 'Zap',
    xpReward: 700,
    requirementType: 'streak',
    requirementValue: 7,
  }
];

export const SYLLABUS_TEMPLATES: Record<EducationLevel, { examGoal: string; subjects: string[] }> = {
  'Primary School': {
    examGoal: 'Common Entrance Preparation',
    subjects: ['Primary Mathematics', 'Quantitative Reasoning', 'Verbal Aptitude', 'Basic Science', 'Social Studies'],
  },
  'Junior Secondary School': {
    examGoal: 'BECE / National Assessment',
    subjects: ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'Introductory Technology', 'Business Studies'],
  },
  'Senior Secondary School': {
    examGoal: 'WAEC / JAMB Preparation',
    subjects: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government'],
  },
  'University': {
    examGoal: 'Semester Examination',
    subjects: ['Calculus & Algebra', 'Computer Programming', 'Data Structures & Algorithms', 'Academic Writing', 'Economics 101'],
  },
  'Professional Certification': {
    examGoal: 'AWS Solutions Architect Associate',
    subjects: ['AWS Compute & Storage Services', 'AWS Virtual Private Cloud Networking', 'AWS Security & IAM', 'AWS Database Systems', 'Serverless Architectures'],
  },
  'Homeschool': {
    examGoal: 'National Curriculum Portfolio',
    subjects: ['Critical Logic & Maths', 'World Geography & History', 'General Chemistry Principles', 'Linguistic Analysis'],
  },
  'JSS 1': {
    examGoal: 'BECE / National Assessment Prep',
    subjects: ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'Introductory Technology', 'Business Studies'],
  },
  'JSS 2': {
    examGoal: 'BECE / National Assessment Prep',
    subjects: ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'Introductory Technology', 'Business Studies'],
  },
  'JSS 3': {
    examGoal: 'BECE / National Assessment Prep',
    subjects: ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'Introductory Technology', 'Business Studies'],
  },
  'SSS 1': {
    examGoal: 'WAEC / JAMB Preparation',
    subjects: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government'],
  },
  'SSS 2': {
    examGoal: 'WAEC / JAMB Preparation',
    subjects: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government'],
  },
  'SSS 3': {
    examGoal: 'WAEC / JAMB Preparation',
    subjects: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Government'],
  }
};

export const SAMPLE_TOPICS_FOR_SUBJECT = (subjectName: string): any[] => {
  const lowercaseSub = subjectName.toLowerCase();
  
  if (lowercaseSub.includes('math') || lowercaseSub.includes('calculus') || lowercaseSub.includes('algebra')) {
    return [
      {
        id: 'tm-math-1',
        name: 'Quadratic & Linear Equations',
        description: 'Solving multi-variable variables, factorization procedures, and graphing curves.',
        masteryScore: 85,
        confidenceScore: 5,
        studyTime: 120,
        notes: 'Factored values are incredibly central. Remember formula: x = (-b ± √(b² - 4ac)) / 2a.',
        status: 'Mastered',
        revisionHistory: ['2026-06-08', '2026-06-10'],
        subtopics: ['Factorization Method', 'Completing the Square', 'Quadratic Formula Graphing', 'Simultaneous Systems'],
        aiRecommendations: ['Revise quadratic curves prior to graphing.', 'Excellent score! Practice complex word problems.'],
        quizResults: [{ score: 5, total: 5, date: '2026-06-10' }]
      },
      {
        id: 'tm-math-2',
        name: 'Trigonometry & Arc Measures',
        description: 'Trigonometric identities, angle measurements inside non-right-angled triangles, and sine/cosine theorems.',
        masteryScore: 55,
        confidenceScore: 3,
        studyTime: 85,
        notes: 'Sine rule is helpful when we have 2 angles and 1 side. Cosine rule: a² = b² + c² - 2bc cos(A).',
        status: 'Learning',
        revisionHistory: ['2026-06-05'],
        subtopics: ['Sine and Cosine Theorems', 'Trigonometric Ratios', 'Pythagorean Identities'],
        aiRecommendations: ['Practice drawing standard trigonometric triangles to anchor ratios.', 'Re-study Sine graph properties.'],
        quizResults: [{ score: 3, total: 5, date: '2026-06-05' }]
      },
      {
        id: 'tm-math-3',
        name: 'Matrices & Vector Spaces',
        description: 'Finding determinants of 3x3 grids, inverse matrix matrices, matrix multiplication, and translation vector spans.',
        masteryScore: 25,
        confidenceScore: 1,
        studyTime: 40,
        notes: 'To compute inverse, first find the cofactor of matrix and then transpose it.',
        status: 'Improving',
        revisionHistory: [],
        subtopics: ['Matrix Determinants', 'Inverse Matrices', 'Vector Addition & Scalar Multiplication'],
        aiRecommendations: ['Start with simple 2x2 inverse computations before tackling 3x3 dimensions.', 'Review scalar scalar vectors.'],
        quizResults: []
      },
      {
        id: 'tm-math-4',
        name: 'Probability Distribution Scales',
        description: 'Mutually exclusive events, independent probabilities, standard deviations, and binomial structures.',
        masteryScore: 10,
        confidenceScore: 1,
        studyTime: 15,
        notes: '',
        status: 'Not Started',
        revisionHistory: [],
        subtopics: ['Independent Trials', 'Tree Diagrams', 'Venn Representation'],
        aiRecommendations: ['Review standard sets and Venn diagrams first.'],
        quizResults: []
      }
    ];
  }

  if (lowercaseSub.includes('physics') || lowercaseSub.includes('science') || lowercaseSub.includes('integrated')) {
    return [
      {
        id: 'tm-phys-1',
        name: 'Force, Gravity & Friction Velocity',
        description: 'Understanding Newton’s core physical laws of acceleration, universal force weights, and friction dynamics.',
        masteryScore: 90,
        confidenceScore: 5,
        studyTime: 150,
        notes: 'Newton’s second law states Force is equivalent to mass multiplied by acceleration (F = ma). Limitless standard mass conversions.',
        status: 'Mastered',
        revisionHistory: ['2026-06-04', '2026-06-09'],
        subtopics: ['Newton’s Three Laws', 'Static vs Dynamic Friction', 'Gravitational Constant Calculations'],
        aiRecommendations: ['You have fully mapped mechanics concepts. Move to thermodynamics.'],
        quizResults: [{ score: 5, total: 5, date: '2026-06-09' }]
      },
      {
        id: 'tm-phys-2',
        name: 'Electromagnetic Field Spangles',
        description: 'Sensing electric fluxes, potential difference voltages, magnetic flux distributions, and current induction flow.',
        masteryScore: 40,
        confidenceScore: 2,
        studyTime: 65,
        notes: 'Ohm’s law: V = IR. Resistance increases when cables extend longer.',
        status: 'Learning',
        revisionHistory: ['2026-06-06'],
        subtopics: ['Ohms Law & Resistance', 'Parallel vs Series Circuit Loops', 'Magnetic Induction Forces'],
        aiRecommendations: ['Re-study resistors configured in modern parallel arrangements.', 'Revise standard charge units.'],
        quizResults: [{ score: 2, total: 5, date: '2026-06-06' }]
      }
    ];
  }

  // Generics
  return [
    {
      id: `tm-${lowercaseSub}-1`,
      name: `Introduction to ${subjectName}`,
      description: `Basic operational models, histories, scopes, and key vocabulary for ${subjectName}.`,
      masteryScore: 45,
      confidenceScore: 3,
      studyTime: 50,
      notes: 'Initial overview notes completed.',
      status: 'Learning',
      revisionHistory: [],
      subtopics: ['Core Definitions', 'Historical Foundations', 'Key Terminologies'],
      aiRecommendations: ['Complete the introductory quiz to assess your initial coverage.'],
      quizResults: []
    },
    {
      id: `tm-${lowercaseSub}-2`,
      name: `Core Applied ${subjectName} Methodologies`,
      description: `Analyzing practical models, case examples, and real-world tools of ${subjectName}.`,
      masteryScore: 10,
      confidenceScore: 1,
      studyTime: 10,
      notes: '',
      status: 'Not Started',
      id_prefix: 'tm-',
      revisionHistory: [],
      subtopics: ['Practical Case-Studies', 'Standard Procedures', 'Performance Indicators'],
      aiRecommendations: ['Read the introductory chapter before tackling dynamic workflows.'],
      quizResults: []
    }
  ];
};

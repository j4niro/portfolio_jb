import {
  Achievement,
  Certification,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ProjectVideo,
  SkillCategory
} from '../models/portfolio.models';

export const PROFILE = {
  firstName: 'Roland Junior Désiré',
  lastName: 'BINI',
  displayName: 'Junior Bini',
  title: 'Élève ingénieur · Data Science & Machine Learning',
  tagline: 'Recherche d\'un stage de fin d\'études en Data Science · 6 mois · à partir d\'avril 2027',
  availability: 'Stage PFE · avril 2027',
  location: 'Brest, France',
  phone: '+33 7 62 69 31 77',
  email: 'kouassi.bini@imt-atlantique.net',
  photo: '',
  drivingLicense: 'Permis B',
  summary:
    'Élève ingénieur à IMT Atlantique en spécialité Mathematical & Computational Engineering, au profil hybride alliant ingénierie logicielle et machine learning. Je recherche un stage pour concevoir et mettre en production des modèles d\'IA sur des données réelles.',
  about:
    'Élève ingénieur à IMT Atlantique (spécialité Mathematical & Computational Engineering, parcours Image et Apprentissage), en double diplôme avec l\'ESATIC, je combine un solide socle en ingénierie logicielle avec la modélisation statistique et le deep learning. Je travaille actuellement sur un projet de recherche avec le RIKEN (Japon) pour prédire l\'évolution des débits des rivières bretonnes d\'ici 2100, à partir de projections climatiques CMIP6 et de réanalyses ERA5. Mes expériences chez Bridge Bank Group, à l\'IFREMER et chez Orange Digital Academy m\'ont appris à livrer des outils fiables, utilisés sur des données réelles. Je cherche aujourd\'hui un stage de fin d\'études pour concevoir des modèles d\'IA et les amener jusqu\'en production.',
  cvFile: 'JuniorBINI_CV_DS.pdf',
  statement:
    'Je transforme des données réelles (climat, rivières, océans) en modèles d\'apprentissage fiables, et je les amène jusqu\'en production avec la rigueur d\'un ingénieur logiciel.',
  coords: { brest: '48.39° N · 4.49° W', abidjan: '5.36° N · 4.01° W' },
  stats: [
    { value: '4', label: 'expériences pro & recherche' },
    { value: '15', label: 'projets réalisés' },
    { value: '2', label: 'diplômes · IMT Atlantique & ESATIC' },
    { value: '2', label: 'podiums en hackathon' }
  ],
  socials: {
    github: 'https://github.com/j4niro',
    linkedin: 'https://www.linkedin.com/in/junior-bini-9463372a2/',
    email: 'mailto:kouassi.bini@imt-atlantique.net'
  }
};

export const EDUCATION: EducationItem[] = [
  {
    period: '2025 - 2027',
    degree: 'Diplôme d\'Ingénieur Généraliste',
    school: 'IMT Atlantique',
    location: 'Brest, France',
    details: [
      'Spécialisation 2025-26 : Développement Collaboratif de Logiciels',
      'Spécialisation 2026-27 : Mathematical & Computational Engineering, parcours Image et Apprentissage',
      'Cours suivis : Machine Learning · Deep Learning · Stochastic Modelling and Analysis · Numerical Methods'
    ]
  },
  {
    period: '2024 - 2027',
    degree: 'Master Systèmes d\'Information et Génie Logiciel (double diplôme)',
    school: 'ESATIC',
    location: 'Abidjan, Côte d\'Ivoire'
  },
  {
    period: '2021 - 2024',
    degree: 'Licence en Systèmes Réseaux Informatiques et Télécommunications - Mention Très Bien',
    school: 'ESATIC',
    location: 'Abidjan, Côte d\'Ivoire'
  }
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Projet de recherche : prédiction des débits de rivières bretonnes',
    company: 'IMT Atlantique / RIKEN (Japon)',
    type: 'Recherche',
    period: 'Depuis sept. 2026',
    location: 'Brest, France',
    current: true,
    highlights: [
      'Anticipation de l\'évolution des débits d\'ici 2100 selon plusieurs scénarios climatiques.',
      'Traitement et harmonisation de données hétérogènes : projections climatiques CMIP6, réanalyses météo ERA5, débits observés HydroPortail.',
      'Calibration sur les bassins bretons de modèles de machine learning développés au RIKEN, puis simulations prospectives.'
    ],
    technologies: ['Python', 'Machine Learning', 'CMIP6', 'ERA5', 'HydroPortail']
  },
  {
    role: 'Stagiaire Développeur Logiciel',
    company: 'Bridge Bank Group',
    type: 'Stage',
    period: 'Mai à sept. 2026 · 4 mois',
    location: 'Département Architecture et Solutions',
    highlights: [
      'Développement d\'une application web de test de performance et de sécurité des API internes de la banque, pour valider leur tenue en charge et détecter leurs vulnérabilités avant la mise en production.',
      'Suivi en temps réel, analyse et recommandations après chaque test pour identifier les goulots d\'étranglement.'
    ],
    technologies: ['Angular', 'FastAPI', 'Python', 'TypeScript']
  },
  {
    role: 'Développeur Logiciel',
    company: 'IFREMER · Projet KOSMOS',
    type: 'Projet',
    period: 'Sept. à déc. 2025 · 3 mois',
    location: 'Brest, France',
    highlights: [
      'Développement d\'un logiciel d\'analyse vidéo pour le dérushage des vidéos sous-marines des campagnes océanographiques KOSMOS.',
      'Outil documenté et livré conforme aux exigences, qui réduit significativement le temps d\'analyse manuelle.'
    ],
    technologies: ['Python', 'Qt', 'OpenCV']
  },
  {
    role: 'Stagiaire Développeur Logiciel',
    company: 'Orange Digital Academy',
    type: 'Stage',
    period: 'Avr. à sept. 2024 · 6 mois',
    location: 'Abidjan, Côte d\'Ivoire',
    highlights: [
      'Application de suivi en temps réel de la consommation énergétique des sites techniques : collecte, traitement et visualisation des données.',
      'Mise en place d\'un pipeline de déploiement continu (CI/CD).'
    ],
    technologies: ['Python', 'React JS', 'Flutter', 'Figma']
  }
];

export const SKILLS: SkillCategory[] = [
  {
    category: 'Data Science & IA',
    icon: 'fa-solid fa-brain',
    skills: ['Python', 'NumPy', 'Pandas', 'PyTorch', 'Julia', 'Jupyter', 'Machine Learning']
  },
  {
    category: 'Deep Learning',
    icon: 'fa-solid fa-diagram-project',
    skills: ['CNN', 'RNN / LSTM', 'U-Net', 'VAE', 'GAN']
  },
  {
    category: 'Statistiques',
    icon: 'fa-solid fa-chart-line',
    skills: ['Processus stochastiques', 'Valeurs extrêmes (GEV)', 'Maximum de vraisemblance', 'Méthodes numériques']
  },
  {
    category: 'Données climatiques',
    icon: 'fa-solid fa-cloud-sun-rain',
    skills: ['ERA5', 'CMIP6', 'Scénarios SSP', 'WeatherBench', 'HydroPortail']
  },
  {
    category: 'Développement',
    icon: 'fa-solid fa-code',
    skills: ['SQL', 'FastAPI', 'APIs REST', 'Java', 'TypeScript', 'React', 'Angular', 'Qt']
  },
  {
    category: 'DevOps & Outils',
    icon: 'fa-solid fa-gears',
    skills: ['Git', 'GitHub', 'GitLab', 'Docker', 'CI/CD', 'Tests unitaires']
  },
  {
    category: 'Langues',
    icon: 'fa-solid fa-language',
    skills: ['Français (natif)', 'Anglais (professionnel)']
  },
  {
    category: 'Savoir-être',
    icon: 'fa-solid fa-people-group',
    skills: ['Esprit d\'équipe', 'Autonomie', 'Esprit critique', 'Gestion de projet', 'Prise de parole en public']
  }
];

export const PROJECTS: ProjectItem[] = [
  {
    kind: 'data',
    featured: true,
    title: 'Prédiction des débits de rivières bretonnes à l\'horizon 2100',
    category: 'Recherche · Machine Learning · Climat',
    period: 'Depuis sept. 2026',
    context: 'IMT Atlantique / RIKEN (Japon)',
    description:
      'Harmonisation de projections climatiques CMIP6, de réanalyses ERA5 et de débits observés HydroPortail, puis calibration sur les bassins bretons de modèles de machine learning développés au RIKEN pour simuler l\'évolution des débits selon plusieurs scénarios climatiques.',
    technologies: ['Python', 'Machine Learning', 'CMIP6', 'ERA5']
  },
  {
    kind: 'data',
    featured: true,
    title: 'Prévision météo par deep learning · WeatherBench',
    category: 'Deep Learning',
    period: '2026',
    context: 'IMT Atlantique · Projet Deep Learning',
    description:
      'Reproduction du benchmark WeatherBench sur les réanalyses ERA5 et étude de l\'effet de la résolution spatiale sur la qualité des prévisions, en complément de variantes d\'architecture U-Net.',
    technologies: ['Python', 'PyTorch', 'U-Net', 'ERA5']
  },
  {
    kind: 'data',
    featured: true,
    title: 'Vagues de chaleur à Brest : analyse et projections jusqu\'en 2100',
    category: 'Statistiques · Valeurs extrêmes',
    period: '2026',
    context: 'IMT Atlantique · Projet Processus Stochastiques',
    description:
      'Détection des vagues de chaleur sur les données ERA5 de 1940 à 2025, puis modélisation des températures extrêmes annuelles par une loi GEV dépendant du CO₂, ajustée par maximum de vraisemblance. Prévisions probabilistes des températures maximales et minimales jusqu\'en 2100 selon trois scénarios SSP.',
    technologies: ['Python', 'GEV', 'Maximum de vraisemblance', 'ERA5']
  },
  {
    kind: 'data',
    title: 'Classification binaire : détection de spam et prédiction du diabète',
    category: 'Machine Learning',
    period: '2026',
    context: 'IMT Atlantique · Projet Machine Learning',
    description:
      'Pipeline de classification sur deux jeux de données, Spambase (équilibré) et Diabetes Health Indicators (déséquilibré, environ 250 000 lignes), avec code modulaire, tests unitaires et versionnage Git en équipe.',
    technologies: ['Python', 'Scikit-learn', 'Pandas', 'Git']
  },
  {
    kind: 'dev',
    title: 'Application de test de performance des API internes critiques de la banque',
    category: 'Full Stack · DevOps',
    period: 'Mai - Sept. 2026',
    context: 'Bridge Bank Group - Département Architecture et Solutions',
    description:
      'Application de tests (concurrent, sequentiel, stress, sécurité) pour fiabiliser et monitorer les performances des API internes critiques de la banque, avec un tableau de bord temps réel (latence, throughput, taux d\'erreur) permettant d\'identifier les goulots d\'étranglement avant mise en production.',
    technologies: ['Angular', 'FastAPI', 'Python', 'TypeScript']
  },
  {
    kind: 'dev',
    title: 'Logiciel d\'analyse de vidéos sous-marines - KOSMOS',
    category: 'Software Engineering · Recherche',
    period: 'Sept. - Déc. 2025',
    context: 'IFREMER',
    description:
      'Logiciel d\'analyse de données vidéo issues de campagnes océanographiques sous-marines, développé pour l\'IFREMER, accompagné d\'une documentation technique permettant une prise en main autonome par les équipes scientifiques.',
    technologies: ['Python', 'PyQt', 'OpenCV'],
    githubUrl: 'https://github.com/sohaibelkarmi/Projet-KOSMOS/tree/main'
  },
  {
    kind: 'data',
    title: 'Application de visualisation des anomalies de températures',
    category :'Data Visualisation · Web',
    period : '',
    context :'IMT Atlantique - UE ISI 2025-2026',
    description:'Projet réalisé dans le cadre de l\'UE ISI 2025-2026 à IMT Atlantique. L\'application permet de visualiser les anomalies de température à la surface du globe entre 1880 et 2025, à partir des données NASA GISTEMP fournies par l\'enseignant au format tempanomaly_4x4grid.json.',
    technologies : [ 'ReactJS', 'TypeScript', 'Redux' ],
    githubUrl : 'https://github.com/j4niro/BigEyes'
  },
  {
    kind: 'dev',
    title: 'Contribution à un logiciel libre - ARSMEDICATECH',
    category :'Full Stack · Software Engineering',
    period : '',
    context :'IMT Atlantique - UE IDL 2025-2026',
    description:'ArsMedicaTech est une application web de gestion médicale destinée aux cabinets médicaux, cliniques, hôpitaux et aux patients. Elle permet de dématérialiser et de gérer les dossiers des patients, d’optimiser les rendez-vous et plannings, de visualiser et analyser les données médicales, d’aider au diagnostic grâce à des modules d’intelligence artificielle.',
    technologies : ['ReactJS', 'TypeScript', 'Docker'],
    githubUrl : 'https://github.com/ArsMedicaTech/arsmedicatech-frontend/pull/11'
  },
  {
    kind: 'dev',
    title: 'Modélisation du réseau de PETRI',
    category :'Software Engineering · Modélisation Mathématique',
    period : '',
    context :'IMT Atlantique - UE MAPD 2025-2026',
    description:'Un réseau de Petri est un modèle mathématique servant à représenter divers systèmes (informatiques, industriels. . .). Il permet de modéliser et de vérifier le comportement dynamique des systèmes à événements discrets comme les systèmes manufacturiers, les systèmes de télécommunications ou les réseaux de transport.',
    technologies : ['Java']
  },
  {
    kind: 'dev',
    title: 'Application de suivi en temps réel de la consommation énergétique',
    category: 'Full Stack · IoT',
    period: 'Avr. - Sept. 2024',
    context: 'Orange Digital Academy',
    description:
      'Application de suivi en temps réel de la consommation énergétique des sites techniques d\'Orange : collecte, traitement et visualisation des données, avec un pipeline de déploiement continu (CI/CD).',
    technologies: ['Python', 'React JS', 'Flutter', 'Figma']
  },
  {
    kind: 'data',
    title: 'Sign to Speech - Traduction de la langue des signes ivoirienne',
    category: 'IA · Machine Learning',
    period: 'En cours',
    context: 'Cellule d\'Innovation et de Développement (CID) - ESATIC',
    description:
      'Développement d\'un modèle de reconnaissance des gestes de la langue des signes ivoirienne et d\'une application web de traduction automatique vers les langues locales, avec des tests d\'interprétation en conditions réelles pour ajuster le modèle. Objectif : favoriser la communication bidirectionnelle et valoriser la langue des signes comme patrimoine ivoirien.',
    technologies: ['Machine Learning', 'Python', 'React JS']
  },
  {
    kind: 'dev',
    title: 'Valorisation du secteur vivrier en Côte d\'Ivoire',
    category: 'Développement Web (Projet académique - APP3)',
    period: 'ESATIC',
    context: 'Apprentissage par projet',
    description:
      'Prototype web contribuant à la digitalisation du secteur vivrier et à la visibilité des acteurs locaux, de la production à la commercialisation. Programmation front-end et modélisation de la base de données.',
    technologies: ['HTML', 'CSS', 'JavaScript']
  },
  {
    kind: 'dev',
    title: 'Système d\'enchères en ligne sécurisé',
    category: 'Développement Web (Projet académique - APP2)',
    period: 'ESATIC',
    context: 'Apprentissage par projet',
    description:
      'Système d\'enchères sécurisé et fonctionnel avec base de données optimisée et gestion dynamique des offres. Modélisation de la base de données et programmation back-end.',
    technologies: ['PHP', 'JavaScript', 'MySQL']
  },
  {
    kind: 'dev',
    title: 'Valorisation du système éducatif en Côte d\'Ivoire',
    category: 'Développement Web (Projet académique - APP1)',
    period: 'ESATIC',
    context: 'Apprentissage par projet',
    description:
      'Prototype web visant à améliorer la visibilité et la valorisation du système éducatif national, favorisant l\'engagement des jeunes dans la formation.',
    technologies: ['HTML', 'CSS', 'JavaScript']
  }
];

// No demo videos were supplied yet, placeholders are left intentionally
// so real recordings/links can be dropped in later without touching the template.
export const PROJECT_VIDEOS: ProjectVideo[] = [
  {
    title: 'Application de test de performance des API internes critiques',
    description: 'Démonstration de l\'outil de test de performance et de sécurité des API chez Bridge Bank Group.',
    technologies: ['Angular', 'FastAPI'],
    thumbnailPlaceholder: 'BBG',
    videoUrl: '/assets/videos/vid_apitester.mp4'
  },
  {
    title: 'Application de visualisation des anomalies de températures',
    description: 'Démonstration de l\'application de visualisation des anomalies de température à la surface du globe entre 1880 et 2025.',
    technologies: ['ReactJS', 'TypeScript', 'Redux'],
    thumbnailPlaceholder: 'BigEyes',
    videoUrl: '/assets/videos/bigeyes_demo.mp4'
  },
  {
    title: 'Logiciel d\'analyse vidéo sous-marine - KOSMOS',
    description: 'Aperçu du logiciel d\'analyse de vidéos océanographiques développé pour l\'IFREMER.',
    technologies: ['Python', 'Qt'],
    thumbnailPlaceholder: 'KOSMOS',
    videoUrl: '/assets/videos/kosmos_demo.mp4'
  },
  {
    title: 'Application de suivi de consommation énergétique',
    description: 'Démonstration de l\'application de suivi temps réel développée chez Orange Digital Academy.',
    technologies: ['React JS', 'Flutter'],
    thumbnailPlaceholder: 'ODA',
    videoUrl: '/assets/videos/simulationKania.mp4'
  },
  {
    title: 'Sign to Speech',
    description: 'Démonstration du modèle de reconnaissance de la langue des signes ivoirienne et de sa traduction en langues locales.',
    technologies: ['Machine Learning', 'React JS'],
    thumbnailPlaceholder: 'S2S',
    videoUrl: ''
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    title: 'Python for Data Science and AI',
    issuer: 'IBM',
    domain: 'Data Science et Intelligence Artificielle',
    skills: ['Python', 'NumPy', 'Pandas', 'Jupyter Notebook'],
    result: 'Certification validée - manipulation de données'
  },
  {
    title: 'Python Project for Data Engineering',
    issuer: 'IBM',
    domain: 'Data Engineering',
    skills: ['Python', 'Web scraping'],
    result: 'Certification validée - réalisation d\'un mini-projet d\'ingénierie de données'
  },
  {
    title: 'Introduction to DevOps',
    issuer: 'IBM',
    domain: 'CI/CD, culture DevOps',
    skills: ['CI/CD', 'DevOps'],
    result: 'Certification validée - compréhension du cycle DevOps et des outils associés'
  },
  {
    title: 'Programming in Python',
    issuer: 'Meta',
    domain: 'Développement logiciel',
    skills: ['Python', 'Structures de données', 'POO'],
    result: 'Certification obtenue avec maîtrise des bases de la programmation Python'
  },
  {
    title: 'Version Control',
    issuer: 'Meta',
    domain: 'Développement collaboratif',
    skills: ['Git', 'GitHub', 'Pull Requests'],
    result: 'Maîtrise des outils de versionnement et bonnes pratiques DevOps'
  },
  {
    title: 'Introduction to Front-End Development',
    issuer: 'Meta',
    domain: 'Développement Web',
    skills: ['HTML', 'CSS', 'JavaScript', 'Responsive design'],
    result: 'Certification validée - prototype d\'interface front-end fonctionnel'
  },
  {
    title: 'Introduction to Back-End Development',
    issuer: 'Meta',
    domain: 'Développement Web',
    skills: ['APIs REST'],
    result: 'Certification validée - gestion des requêtes et réponses serveur'
  },
  {
    title: 'Computer and Online Essentials',
    issuer: 'ICDL',
    domain: 'Compétences numériques de base',
    skills: ['PC', 'Gestion de fichiers', 'Navigation Internet', 'Sécurité'],
    result: 'Certification ICDL validée'
  },
  {
    title: 'Applications Essentials',
    issuer: 'ICDL',
    domain: 'Outils bureautiques',
    skills: ['Word', 'Excel', 'PowerPoint'],
    result: 'Certification ICDL validée (création de documents et présentations professionnels)'
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    title: '2ᵉ place - Hackathon African Digital Week',
    event: 'IA citoyenne : Services publics intelligents et accessibles',
    period: '30-31 mai 2026',
    description:
      'Conception et configuration d\'un chatbot basé sur un modèle existant, adapté pour répondre aux besoins des citoyens.',
    result: 'Chatbot fonctionnel présenté devant le jury, lauréat de la 2ᵉ place du hackathon.'
  },
  {
    title: '2ᵉ place - Technovore Hackathon',
    event: 'Assistant de paiement électronique sur Messenger',
    period: '',
    description:
      'Création d\'un chatbot via un outil no-code, définition du scénario de conversation et des parcours utilisateurs, intégration de boutons et messages automatiques dans Messenger.',
    result: 'Chatbot fonctionnel présenté au jury, avec la 2ᵉ place du hackathon.'
  },
  {
    title: 'Secrétaire Générale du Club Informatique',
    event: 'ESATIC',
    period: '',
    description:
      'Gestion administrative du club et coordination des activités internes : organisation de réunions et rédaction des procès-verbaux.',
    result: 'Leadership, organisation et communication au service du club informatique.'
  }
];

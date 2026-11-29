import type { Candidate, Offer, QuizQuestion, Review, Task } from "./domain";

const THUMBNAIL = "/images/offers/thumbnail.jpg";

const REVIEWS: Review[] = [
  {
    id: "r1",
    author: "GADO Renée",
    role: "Expert en cybersécurité",
    rating: 4,
    postedAt: "Aujourd’hui, 09:27",
    text: "Collaboration très agréable : les livrables étaient clairs, remis à temps et conformes à la demande.",
    photo: "/images/people/reviewer-1.jpg",
  },
  {
    id: "r2",
    author: "ADAMA Traoré",
    role: "DG de la banque TANG",
    rating: 3,
    postedAt: "Aujourd’hui, 09:27",
    text: "Bon travail dans l’ensemble. Quelques échanges ont été nécessaires pour préciser le besoin.",
    photo: "/images/people/reviewer-2.jpg",
  },
  {
    id: "r3",
    author: "AISSATOU Tama",
    role: "Assistante clientèle",
    rating: 4,
    postedAt: "Aujourd’hui, 09:27",
    text: "Réactif et attentif aux retours. Je referai appel à ce collaborateur pour un prochain projet.",
    photo: "/images/people/reviewer-3.jpg",
  },
  {
    id: "r4",
    author: "ADAMA Traoré",
    role: "DG de la banque TANG",
    rating: 3,
    postedAt: "Aujourd’hui, 09:27",
    text: "Résultat satisfaisant et bonne communication tout au long de la mission.",
    photo: "/images/people/reviewer-4.jpg",
  },
];

const EXPERIENCES = [
  { id: "e1", organization: "JFRH Enterprise", title: "Expert en cybersécurité", period: "Septembre 2017 - Aujourd’hui" },
  { id: "e2", organization: "JFRH Enterprise", title: "Expert en cybersécurité", period: "Septembre 2017 - Aujourd’hui" },
  { id: "e3", organization: "JFRH Enterprise", title: "Expert en cybersécurité", period: "Septembre 2017 - Aujourd’hui" },
];

const EDUCATION = [
  { id: "f1", organization: "École polytechnique d’Abomey-Calavi", title: "Diplôme d’ingénieur informatique", period: "Septembre 2017 - Aujourd’hui" },
  { id: "f2", organization: "École secondaire les Rois", title: "Obtention du baccalauréat", period: "Septembre 2017 - Aujourd’hui" },
  { id: "f3", organization: "JFRH Enterprise", title: "Expert en cybersécurité", period: "Septembre 2017 - Aujourd’hui" },
];

const BIO =
  "Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez. Profil à compléter avec la présentation réelle du collaborateur.";

function candidate(
  id: string,
  fullName: string,
  quizScore: number,
  photoIndex: number,
  email: string,
  phone: string,
): Candidate {
  return {
    id,
    fullName,
    profession: "Expert en cybersécurité",
    email,
    phone,
    rating: 4,
    reviewCount: 54,
    quizScore,
    bio: BIO,
    photo: `/images/people/candidate-${photoIndex}.jpg`,
    tasksDone: 45,
    recommendations: 45,
    hoursWorked: 45,
    reviews: REVIEWS,
    experiences: EXPERIENCES,
    education: EDUCATION,
  };
}

export const CANDIDATES: Candidate[] = [
  candidate("dasilva-elene", "DASILVA Elene", 65, 1, "elene.dasilva@example.com", "+229 61 00 00 01"),
  candidate("domingo-fulgence", "DOMINGO Fulgence", 45, 2, "fulgence.domingo@example.com", "+229 61 00 00 02"),
  candidate("azifan-rose", "AZIFAN Rose", 15, 3, "rose.azifan@example.com", "+229 61 00 00 03"),
  candidate("tako-bernice", "TAKO Bernice", 65, 4, "bernice.tako@example.com", "+229 61 00 00 04"),
  candidate("hessanon-jim", "HESSANON Jim", 65, 5, "jimhessanon@gmail.com", "+229 61 00 00 00"),
  candidate("adjovi-elene", "ADJOVI Elene", 65, 6, "elene.adjovi@example.com", "+229 61 00 00 06"),
];

const ALL_SKILLS = ["Web Design", "Java", "Marketing", "DevOps", "Développement mobile"];

const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ac augue ut adipiscing est magna turpis praesent volutpat volutpat. Amet, id eget aenean viverra a pulvinar. Eu varius sed ut libero ut bibendum…";

const TASKS: Task[] = [
  {
    id: "back-end-developer",
    title: "Back-end Developer",
    description: LOREM,
    skills: ALL_SKILLS,
    budgetMin: 30000,
    budgetMax: 60000,
    currency: "XOF",
    deadline: "2027-01-15",
    thumbnail: "/images/offers/task-backend.jpg",
    candidateIds: CANDIDATES.map((item) => item.id),
  },
  {
    id: "maintenance-devops",
    title: "Maintenance DevOps",
    description: LOREM,
    skills: ["DevOps", "Java"],
    budgetMin: 30000,
    budgetMax: 60000,
    currency: "XOF",
    deadline: "2027-01-15",
    thumbnail: "/images/offers/task-backend.jpg",
    candidateIds: ["tako-bernice", "hessanon-jim"],
  },
  {
    id: "front-end-developer",
    title: "Front-end Developer",
    description: LOREM,
    skills: ["Web Design", "Marketing"],
    budgetMin: 30000,
    budgetMax: 60000,
    currency: "XOF",
    deadline: "2027-01-15",
    thumbnail: "/images/offers/task-backend.jpg",
    candidateIds: ["dasilva-elene", "azifan-rose", "adjovi-elene"],
  },
];

const ATTACHMENTS = [
  { id: "a1", name: "Fichier_de_l’avenir.jpg" },
  { id: "a2", name: "affiche_moi.jpg" },
  { id: "a3", name: "project_brief.jpg" },
];

function offer(
  id: string,
  title: string,
  skills: string[],
  delegatorName: string,
  tasks: Task[],
): Offer {
  return {
    id,
    title,
    description: LOREM,
    skills,
    budgetMin: 30000,
    budgetMax: 60000,
    currency: "XOF",
    deadline: "2027-01-15",
    delegatorName,
    thumbnail: THUMBNAIL,
    availableTasks: tasks.length,
    rating: 4,
    reviewCount: 54,
    attachments: ATTACHMENTS,
    reviews: REVIEWS,
    tasks,
  };
}

export const OFFERS: Offer[] = [
  offer("conception-site-web", "Conception de site web", ALL_SKILLS, "JAGOU Karis", TASKS),
  offer("identite-visuelle", "Identité visuelle pour une startup", ["Web Design", "Marketing"], "JAGOU Karis", [TASKS[2]]),
  offer("application-livraison", "Application mobile de livraison", ["Développement mobile", "Java"], "KAKPA Karis", [TASKS[0], TASKS[1]]),
  offer("audit-securite", "Audit de sécurité réseau", ["DevOps", "Intelligence artificielle"], "KAKPA Karis", [TASKS[1]]),
];

export const SKILL_FILTERS = [
  "Web Design",
  "Java",
  "Marketing",
  "DevOps",
  "Développement mobile",
  "Intelligence artificielle",
  "Datascience",
] as const;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    text: "Quel est le terme de réseautage utilisé à la fois pour désigner les répéteurs multiports et un dispositif au centre d’un réseau à topologie en étoile ?",
    options: [
      { id: "a", label: "Pont" },
      { id: "b", label: "Concentrateur" },
      { id: "c", label: "Port" },
    ],
    correctOptionIds: ["b"],
  },
  {
    id: "q2",
    text: "Quelles adresses font partie des plages privées IPv4 ?",
    options: [
      { id: "a", label: "10.0.0.1" },
      { id: "b", label: "8.8.8.8" },
      { id: "c", label: "192.168.1.10" },
      { id: "d", label: "172.15.0.1" },
    ],
    correctOptionIds: ["a", "c"],
  },
  {
    id: "q3",
    text: "Quel protocole traduit un nom de domaine en adresse IP ?",
    options: [
      { id: "a", label: "DHCP" },
      { id: "b", label: "DNS" },
      { id: "c", label: "SMTP" },
    ],
    correctOptionIds: ["b"],
  },
  {
    id: "q4",
    text: "Quels éléments protègent un réseau contre les accès non autorisés ?",
    options: [
      { id: "a", label: "Un pare-feu" },
      { id: "b", label: "Un câble RJ45" },
      { id: "c", label: "Une authentification forte" },
      { id: "d", label: "Un répéteur" },
    ],
    correctOptionIds: ["a", "c"],
  },
  {
    id: "q5",
    text: "Quel port est utilisé par défaut par HTTPS ?",
    options: [
      { id: "a", label: "80" },
      { id: "b", label: "443" },
      { id: "c", label: "21" },
    ],
    correctOptionIds: ["b"],
  },
];

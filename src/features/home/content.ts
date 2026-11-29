export type BenefitKind = "quality" | "speed" | "security";

export type WhyBenefit = {
  kind: BenefitKind;
  title: string;
  description: string;
};

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  photo: string;
};

export type Partner = {
  name: string;
  src: string;
  width: number;
  height: number;
  logoHeight: number;
};

export const PARTNERS: readonly Partner[] = [
  {
    name: "Sèmè City",
    src: "/images/partners/seme-city.png",
    width: 163,
    height: 34,
    logoHeight: 24,
  },
  {
    name: "Google",
    src: "/images/partners/google.png",
    width: 88,
    height: 31,
    logoHeight: 28,
  },
  {
    name: "Amazon",
    src: "/images/partners/amazon.png",
    width: 98,
    height: 43,
    logoHeight: 26,
  },
  {
    name: "MTN",
    src: "/images/partners/mtn.png",
    width: 78,
    height: 45,
    logoHeight: 32,
  },
  {
    name: "Gouvernement du Bénin",
    src: "/images/partners/benin.png",
    width: 128,
    height: 42,
    logoHeight: 28,
  },
];

export const WHY_BENEFITS: readonly WhyBenefit[] = [
  {
    kind: "quality",
    title: "Qualité de travail",
    description:
      "Chaque collaborateur passe un test de compétences avant d’être retenu, pour des résultats à la hauteur de vos attentes.",
  },
  {
    kind: "speed",
    title: "Optimiser vos tâches",
    description:
      "Décrivez votre tâche une seule fois, recevez des candidatures qualifiées et suivez l’avancement au même endroit.",
  },
  {
    kind: "security",
    title: "Transaction sécurisée",
    description:
      "Les fonds sont conservés jusqu’à la validation du travail, puis libérés au collaborateur.",
  },
];

export const PROFESSIONAL_BENEFITS: readonly string[] = [
  "Trouvez des collaborateurs facilement",
  "Gagnez en expérience et en réflexe sur les tâches qui vous sont confiées",
  "Restez productif",
  "Économisez votre énergie et gagnez en finance comme vous voulez",
];

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "marc-tayson",
    name: "Marc Tayson",
    role: "Ingénieur en informatique",
    quote: "Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez",
    initials: "MT",
    photo: "/images/home/testimonial-marc.jpg",
  },
  {
    id: "ella-toko",
    name: "Ella TOKO",
    role: "Gestionnaire d’entreprises",
    quote: "Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez",
    initials: "ET",
    photo: "/images/home/testimonial-ella.jpg",
  },
];

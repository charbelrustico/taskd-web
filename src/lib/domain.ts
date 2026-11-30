export type Currency = "XOF";

export type Review = {
  id: string;
  author: string;
  role: string;
  rating: number;
  postedAt: string;
  text: string;
  photo?: string;
};

export type Attachment = {
  id: string;
  name: string;
};

export type Experience = {
  id: string;
  organization: string;
  title: string;
  period: string;
};

export type Candidate = {
  id: string;
  fullName: string;
  profession: string;
  email: string;
  phone: string;
  rating: number;
  reviewCount: number;
  quizScore: number;
  bio: string;
  photo: string;
  tasksDone: number;
  recommendations: number;
  hoursWorked: number;
  reviews: Review[];
  experiences: Experience[];
  education: Experience[];
};

export type Task = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  currency: Currency;
  deadline: string;
  thumbnail: string;
  candidateIds: string[];
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  currency: Currency;
  deadline: string;
  delegatorName: string;
  thumbnail: string;
  availableTasks: number;
  rating: number;
  reviewCount: number;
  attachments: Attachment[];
  reviews: Review[];
  tasks: Task[];
};

export type QuizOption = {
  id: string;
  label: string;
};

export type QuizQuestion = {
  id: string;
  text: string;
  options: QuizOption[];
  correctOptionIds: string[];
};

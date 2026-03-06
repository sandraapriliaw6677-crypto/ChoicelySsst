
export type Language = 'id' | 'en';

export type AgeGroup = 'child' | 'teen' | 'young_adult' | 'adult';

export type PriorityCategory = 'I' | 'II' | 'III' | 'IV';

export type SessionMode = 'full' | 'learn' | 'history';

export type ChoiceReason = 'important' | 'urgent' | 'emotional' | 'suggested' | 'other';

export interface Item {
  id: string;
  name: string;
  price: number;
  benefit: string;
  category: 'need' | 'want';
  urgency: 'urgent' | 'not_urgent';
  priority?: PriorityCategory;
  reason?: ChoiceReason;
  customReason?: string;
}

export interface Scenario {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  initialBudget: number;
  icon: string;
}

export interface AIFeedbackStructured {
  consequences: string;
  suggestions: string;
  reflectionQuestions: string[];
}

export interface Translation {
  welcome: string;
  subtitle: string;
  start: string;
  selectAge: string;
  age811: string;
  age1215: string;
  age1618: string;
  ageAdult: string;
  needsVsWants: string;
  eduTitle: string;
  eduContent: string;
  eduNeedsTitle: string;
  eduNeedsDesc: string;
  eduWantsTitle: string;
  eduWantsDesc: string;
  eduPriorityTitle: string;
  eduPriorityDesc: string;
  checkIn: string;
  scenarioTitle: string;
  addItem: string;
  itemName: string;
  itemPrice: string;
  itemBenefit: string;
  isNeed: string;
  isWant: string;
  isUrgent: string;
  isNotUrgent: string;
  matrixTitle: string;
  quadrant1: string;
  quadrant2: string;
  quadrant3: string;
  quadrant4: string;
  quadrant1Desc: string;
  quadrant2Desc: string;
  quadrant3Desc: string;
  quadrant4Desc: string;
  simulation: string;
  feedback: string;
  reflection: string;
  congrats: string;
  analyze: string;
  budgetLeft: string;
  addBtn: string;
  next: string;
  back: string;
  backToHome: string;
  consequencesTitle: string;
  suggestionsTitle: string;
  reflectionTitle: string;
  adjustBudget: string;
  confirmBudget: string;
  greeting: string;
  readyPrompt: string;
  // New Menu Items
  menuStartSession: string;
  menuStartSessionDesc: string;
  menuLearnFirst: string;
  menuLearnFirstDesc: string;
  menuHistory: string;
  menuHistoryDesc: string;
  emptyHistory: string;
  otherScenario: string;
  scenarioCustomTitle: string;
  scenarioCustomDesc: string;
  scenarioCustomBudget: string;
  edit: string;
  delete: string;
  choiceStats: string;
  safeChoice: string;
  riskyChoice: string;
  statsTitle: string;
  statsDesc: string;
  home: string;
  account: string;
  login: string;
  register: string;
  email: string;
  password: string;
  logout: string;
  noAccount: string;
  haveAccount: string;
  welcomeBack: string;
  createAccount: string;
  selectAvatar: string;
  loginDesc: string;
  privacy: string;
  language: string;
  loginRequired: string;
  loginToSeeHistory: string;
  choiceReasonTitle: string;
  reasonImportant: string;
  reasonUrgent: string;
  reasonEmotional: string;
  reasonSuggested: string;
  reasonOther: string;
  customReasonPlaceholder: string;
  statsInsightReason: string;
  statsInsightTime: string;
  statsInsightTrend: string;
  statsReasonImportant: string;
  statsReasonUrgent: string;
  statsReasonEmotional: string;
  statsReasonSuggested: string;
  statsTimeMorning: string;
  statsTimeAfternoon: string;
  statsTimeEvening: string;
  statsTrendSafe: string;
  statsTrendRisky: string;
  statsTrendStable: string;
  profile: string;
  accountMenuTitle: string;
  nicknameLabel: string;
  connectedAccount: string;
  nicknamePlaceholder: string;
  understand: string;
  loginMenu: string;
}

export type AccountSection = 'login' | 'profile' | 'history' | 'stats';

export interface HistorySession {
  id: string;
  date: string;
  timestamp: number;
  ageGroup: AgeGroup;
  scenario: Scenario;
  items: Item[];
  feedback: AIFeedbackStructured;
  totalSpent: number;
  budget: number;
}

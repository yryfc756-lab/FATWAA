
export enum MessageRole {
  USER = 'user',
  MUFTI = 'mufti',
  SYSTEM = 'system'
}

export enum AgentStep {
  IDLE = 'idle',
  GATEKEEPER = 'gatekeeper', // 1. المحقق: فهم السؤال وتجريده
  DESCRIBER = 'describer',   // 2. الموصف: توصيف الواقع علمياً (تحقيق المناط الخاص)
  LIBRARIAN = 'librarian',   // 3. المؤصل: البحث عن العلل في الكتب (تخريج المناط)
  LINKER = 'linker',         // 4. الفقيه: الربط بين الواقع والعلة (تنقيح المناط)
  DRAFTER = 'drafter',       // 5. الكاتب: صياغة الفتوى الأولية
  REVIEWER = 'reviewer',     // 6. المدقق: المراجعة والتدقيق النهائي
  COMPLETED = 'completed'
}

export interface Source {
  book: string;
  page: string;
  excerpt: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  sources?: Source[];
  timestamp: Date;
  isThinking?: boolean;
  currentStep?: AgentStep;
}

/** 印刷题号不跟随页面顺序重排。题意、直觉、推导、例子均为本站补讲。 */
export interface ThinkingQuestion {
  id: string; // "2.18"
  section: string; // "2.2"
  page: number;
  title: string;
  prompt: string;
  idea: string;
  steps: string[];
  example: string;
  pitfall: string;
  related?: string[]; // existing section / lab / block ids, other problems use "q-1.4"
}

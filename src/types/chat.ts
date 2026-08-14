export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
};

export type ChatAction =
  | {
      type: "replace_protein";
      from: string;
      to: string;
    }
  | {
      type: "make_breakfast_practical";
    }
  | {
      type: "make_plan_cheaper";
    }
  | {
      type: "remove_whey";
    }
  | {
      type: "none";
    };

export type ChatRequest = {
  message: string;
  currentGoal?: string;
};

export type ChatResponse = {
  reply: string;
  action: ChatAction;
};
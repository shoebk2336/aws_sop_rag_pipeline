export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

export type Conversation = {
  chat_id: string;
  title: string;
  updated_at: string;
};

export type ChatResponse = {
  chat_id: string;
  message_id: string;
  answer: string;
  sources: string[];
  created_at: string;
};

export type ChatHistory = {
  chat_id: string;
  messages: ChatMessage[];
  next_token?: string | null;
};

export type ConversationList = {
  chats: Conversation[];
  next_token?: string | null;
};

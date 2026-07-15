export type ConversationStatus = "open" | "resolved" | "pending" | "bot";
export type PipelineStage = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost";
export type MessageType = "text" | "image" | "audio" | "video" | "document" | "template" | "location";
export type MessageDirection = "inbound" | "outbound";

export interface CrmContact {
  id: string;
  tenantId: string;
  waId: string;
  name: string;
  phone: string;
  email?: string | null;
  tags: string[];
  notes?: string | null;
  pipelineStage: PipelineStage;
  assignedTo?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface CrmMessage {
  id: string;
  tenantId: string;
  conversationId: string;
  direction: MessageDirection;
  type: MessageType;
  content?: string | null;
  mediaUrl?: string | null;
  status: string;
  waMessageId?: string | null;
  createdAt: string;
}

export interface CrmConversation {
  id: string;
  tenantId: string;
  contactId: string;
  waAccountId: string;
  status: ConversationStatus;
  assignedTo?: string | null;
  lastMessageAt?: string | null;
  createdAt: string;
  updatedAt: string;
  contact: CrmContact;
  messages?: CrmMessage[];
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

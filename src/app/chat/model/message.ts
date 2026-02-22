export interface Message {
  to: string;
  content: string;
  messageId: string;
  messageTime: string;
  from: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  timestamp: number;
}
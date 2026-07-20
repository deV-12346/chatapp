import { Message } from "../components/chat/types";

export interface StatusUpdateType {
    user_id:number;
    status:string;
    last_seen:string
}
export interface onSeenType {
    conversation_id:number;
    user_id:number;
}
export interface LastMessageType {
    conversation_id:number;
    last_message:string | null;
    last_message_time: string;
    sender_id:number;
    receiver_id:number
}
export interface LoadMoreMessagesType {
    hasMore:boolean,
    messages:Message[]
}
export interface JoinConversationTypes{
    conversation_id: number;
    messages: Message[]
}
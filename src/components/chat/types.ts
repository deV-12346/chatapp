import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// 1. Initialize Plugins
dayjs.extend(utc);
dayjs.extend(timezone);

// 2. Constants
const IST = 'Asia/Kolkata';

// 3. Interfaces
export interface MediaType{
   id:number
   url: string;
   public_id: string;
   type: string;
}
export interface Message {
  msg_id: number;
  content: string;
  convo_id: number;
  sender_id: number;
  status: 'sent' | 'delivered' | 'seen';
  isdeleted: boolean;
  parent_message_id: number | null;
  created_at: string;
  updated_at: string;
  // flat media fields from backend
  media?:MediaType[]
}
export interface MediaAttachment {
  url: string | null
  public_id: string | null
  created_at: string | null
  // type is derived from url — /video/ = video, else image
}

export function getMediaType(url: string | null): 'image' | 'video' | 'audio' {
  if (!url) return 'image'
  if (url.includes('/video/')) return 'video'
  if (url.includes('/audio/') || url.endsWith('.mp3') || url.endsWith('.wav') || url.endsWith('.ogg')) return 'audio'
  return 'image'
}

// Local preview before upload
export interface LocalMedia {
  id: string;
  file: File;
  preview: string;
  type: 'image' | 'video';
}

export interface Contact {
  u_id: number;
  username: string;
  email: string;
  profile_picture?: string;
  status:string,
  last_seen:Date
  last_message: string,
  last_message_time:string,
  unreadCount: number,
}

// 4. UI Helpers
export const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-cyan-500',
  'bg-fuchsia-500',
];

// 5. Utility Functions

/**
 * Formats ISO string (UTC) → IST time (e.g., "6:40 AM")
 */
export const formatTime = (date: string): string => {
  return dayjs(date).tz(IST).format('h:mm A');
};

/**
 * Returns "Today", "Yesterday", or formatted date (IST)
 */
export const formatDateDivider = (date: string): string => {
  const d = dayjs(date).tz(IST);
  const today = dayjs().tz(IST);

  if (d.isSame(today, 'day')) return 'Today';
  if (d.isSame(today.subtract(1, 'day'), 'day')) return 'Yesterday';

  return d.format('dddd, MMM D');
};

/**
 * Optional: full date-time (debug / logs)
 */
export const formatFullDateTime = (date: string): string => {
  return dayjs(date).tz(IST).format('DD MMM YYYY, h:mm A');
};
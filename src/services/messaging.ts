import type { Chat, Person } from '../types';

export type Message = Chat['messages'][number];

export function ensureConversation(chats: Chat[], contact?: Person): Chat[] {
  if (!contact || chats.some(({ id }) => id === contact.id)) return chats;
  return [
    ...chats,
    {
      id: contact.id,
      name: contact.name,
      members: [contact.id],
      avatar: contact.avatar,
      messages: [],
    },
  ];
}

export function appendMessage(
  chats: Chat[],
  chatId: string,
  message: Message,
  blocked: readonly string[],
): Chat[] {
  if (blocked.includes(chatId) || !message.text.trim()) return chats;
  const target = chats.find(({ id }) => id === chatId);
  if (!target || target.messages.some(({ id }) => id === message.id))
    return chats;
  return chats.map((chat) =>
    chat === target ? { ...chat, messages: [...chat.messages, message] } : chat,
  );
}

export const conversationReadKey = (id: string) => 'chat:' + id;

export function unreadConversations(
  chats: Chat[],
  viewer: string,
  read: readonly string[],
  blocked: readonly string[],
): Chat[] {
  return chats.filter((chat) => {
    const hasIncoming = chat.messages.some(
      ({ from }) => from !== viewer && !blocked.includes(from),
    );
    return (
      !blocked.includes(chat.id) &&
      hasIncoming &&
      !read.includes(conversationReadKey(chat.id))
    );
  });
}

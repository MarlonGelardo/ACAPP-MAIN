import { useCallback, useEffect, useState } from 'react';
import { createChatHubConnection, getChatConversations } from '../services/chatService';

export default function useUnreadChatCount() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setCount(0);
      return;
    }

    try {
      const conversations = await getChatConversations();
      setCount(conversations.reduce((total, conversation) => total + (conversation.unreadCount || 0), 0));
    } catch {
      // Keep navigation available if the chat service is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    let active = true;
    const refreshIfActive = () => {
      if (active) void refresh();
    };
    const connection = createChatHubConnection();

    connection.on('message.created', refreshIfActive);
    connection.on('conversation.created', refreshIfActive);
    connection.on('conversation.read', refreshIfActive);
    connection.onreconnected(refreshIfActive);
    void connection.start().catch(() => {});

    refreshIfActive();
    const intervalId = window.setInterval(refreshIfActive, 15000);
    window.addEventListener('focus', refreshIfActive);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshIfActive);
      connection.off('message.created', refreshIfActive);
      connection.off('conversation.created', refreshIfActive);
      connection.off('conversation.read', refreshIfActive);
      void connection.stop();
    };
  }, [refresh]);

  return count;
}

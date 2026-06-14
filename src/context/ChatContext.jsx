import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../utils/api';
import { CHAT_AI } from '../utils/helpers';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { emit, on, isConnected } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [aiTyping, setAiTyping] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isAIChat = activeChat?._id === CHAT_AI._id;

  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/users/conversations');
      setConversations(data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  }, []);

  const fetchMessages = useCallback(async (userId) => {
    if (userId === CHAT_AI._id) {
      try {
        const { data } = await api.get('/messages/ai/history');
        setMessages(data);
      } catch {
        setMessages([]);
      }
      return;
    }

    try {
      const { data } = await api.get(`/messages/${userId}`);
      setMessages(data);
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchConversations();
      fetchUsers();
    }
  }, [user, fetchConversations, fetchUsers]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat._id);
      setStreamingText('');
      setIsStreaming(false);
    } else {
      setMessages([]);
    }
  }, [activeChat, fetchMessages]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubReceive = on('receiveMessage', (message) => {
      const senderId = String(message.sender._id);
      const receiverId = String(message.receiver._id);
      const activeId = activeChat ? String(activeChat._id) : null;
      const myId = String(user._id);

      const isRelevant =
        activeChat &&
        ((senderId === activeId && receiverId === myId) ||
          (senderId === myId && receiverId === activeId) ||
          (isAIChat && message.isAI && senderId === myId));

      if (isRelevant && message.type !== 'ai') {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
      }

      if (!isAIChat || message.type !== 'ai') {
        fetchConversations();
      }
    });

    const unsubDelete = on('messageDeleted', (message) => {
      setMessages((prev) => prev.map((m) => (m._id === message._id ? message : m)));
    });

    const unsubTyping = on('typingState', ({ senderId, isTyping }) => {
      setTypingUsers((prev) => ({ ...prev, [senderId]: isTyping }));
    });

    const unsubAITyping = on('aiTyping', ({ isTyping }) => {
      setAiTyping(isTyping);
    });

    const unsubStreamStart = on('aiStreamStart', () => {
      setIsStreaming(true);
      setStreamingText('');
      setAiTyping(false);
    });

    const unsubStreamChunk = on('aiStreamChunk', ({ chunk }) => {
      setStreamingText((prev) => prev + chunk);
    });

    const unsubStreamEnd = on('aiStreamEnd', ({ message }) => {
      setIsStreaming(false);
      setStreamingText('');
      setMessages((prev) => {
        if (prev.some((m) => m._id === message._id)) return prev;
        return [...prev, message];
      });
    });

    const unsubStatus = on('userStatus', ({ userId, status }) => {
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, status } : u)));
      if (activeChat?._id === userId) {
        setActiveChat((prev) => (prev ? { ...prev, status } : prev));
      }
    });

    return () => {
      unsubReceive?.();
      unsubDelete?.();
      unsubTyping?.();
      unsubAITyping?.();
      unsubStreamStart?.();
      unsubStreamChunk?.();
      unsubStreamEnd?.();
      unsubStatus?.();
    };
  }, [isConnected, activeChat, user, isAIChat, on, fetchConversations]);

  const sendMessage = (text) => {
    if (!activeChat || !text.trim()) return;

    if (isAIChat) {
      emit('sendAIMessage', { text: text.trim() });
      return;
    }

    emit('sendMessage', {
      receiverId: activeChat._id,
      text: text.trim(),
      type: 'text',
    });
  };

  const sendTyping = (isTyping) => {
    if (!activeChat || isAIChat) return;
    emit('typingState', { receiverId: activeChat._id, isTyping });
  };

  const deleteMessage = (messageId) => {
    emit('deleteMessage', { messageId });
  };

  const clearAIChat = async () => {
    try {
      await api.delete('/messages/ai/clear');
      setMessages([]);
      setStreamingText('');
      setIsStreaming(false);
    } catch (err) {
      console.error('Failed to clear AI chat:', err);
    }
  };

  const selectChat = (chat) => {
    setActiveChat(chat);
    setTypingUsers({});
    setStreamingText('');
    setIsStreaming(false);
  };

  const chatUserIds = new Set(conversations.map((c) => c.user._id));

  const filteredChats = () => {
    const aiEntry = { user: CHAT_AI, lastMessage: null, isAI: true };
    const chats = [aiEntry, ...conversations];

    if (!searchQuery.trim()) return chats;
    const q = searchQuery.toLowerCase();
    return chats.filter(
      (c) =>
        c.user.username.toLowerCase().includes(q) ||
        c.lastMessage?.text?.toLowerCase().includes(q)
    );
  };

  const otherUsers = () => {
    const list = users.filter((u) => !chatUserIds.has(u._id));
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter((u) => u.username.toLowerCase().includes(q));
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        users,
        activeChat,
        messages,
        typingUsers,
        aiTyping,
        streamingText,
        isStreaming,
        searchQuery,
        setSearchQuery,
        sendMessage,
        sendTyping,
        deleteMessage,
        clearAIChat,
        selectChat,
        filteredChats,
        otherUsers,
        isAIChat,
        CHAT_AI,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within ChatProvider');
  return context;
};

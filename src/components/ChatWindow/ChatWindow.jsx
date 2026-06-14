import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { formatRelativeTime } from '../../utils/helpers';

const MessageBubble = ({ message }) => {
  const { user } = useAuth();
  const isOwn = String(message.sender._id) === String(user._id);
  const isDeleted = message.deletedForEveryone || message.isDeleted;

  return (
    <div className={`flex mb-4 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
        <div className={isOwn ? 'bubble-sent' : 'bubble-received'}>
          <p className={`text-sm leading-relaxed break-words ${isDeleted ? 'italic opacity-70' : ''}`}>
            {isDeleted ? 'This message was deleted' : message.text}
          </p>
        </div>
        <span className="text-xs text-gray-400 mt-1 px-1">
          {formatRelativeTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
};

const ChatHeader = () => {
  const { activeChat, typingUsers } = useChat();

  if (!activeChat) return null;

  const isTyping = typingUsers[activeChat._id];

  return (
    <div className="h-14 flex items-center gap-3 px-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
      <div className="relative">
        <img src={activeChat.avatar} alt={activeChat.username} className="w-9 h-9 rounded-full object-cover" />
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 ${
            activeChat.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      </div>
      <div>
        <h2 className="font-semibold text-gray-900 dark:text-white text-sm">{activeChat.username}</h2>
        {isTyping && <p className="text-xs text-chat-blue dark:text-blue-400">typing...</p>}
      </div>
    </div>
  );
};

const ChatInput = () => {
  const { sendMessage, sendTyping } = useChat();
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(text);
    setText('');
    sendTyping(false);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Write a message"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            sendTyping(e.target.value.length > 0);
          }}
          className="chat-input flex-1"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="p-3 rounded-full bg-chat-blue text-white hover:bg-blue-600 disabled:opacity-40 transition-colors shrink-0"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </form>
  );
};

const MessageFeed = () => {
  const { messages } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50 dark:bg-gray-950">
      {messages.map((msg) => (
        <MessageBubble key={msg._id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

const EmptyState = () => (
  <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-950">
    <p className="text-gray-400 text-sm">Select a chat to start messaging</p>
  </div>
);

const ChatWindow = () => {
  const { activeChat, isAIChat } = useChat();

  if (!activeChat) return <EmptyState />;
  if (isAIChat) return null;

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      <ChatHeader />
      <MessageFeed />
      <ChatInput />
    </div>
  );
};

export default ChatWindow;

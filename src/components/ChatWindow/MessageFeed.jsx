import { useEffect, useRef } from 'react';
import { Bot } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import MessageBubble from './MessageBubble';

const MessageFeed = () => {
  const { messages, activeChat, isAIChat, aiTyping } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiTyping]);

  if (!activeChat) return null;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 bg-silver/50 dark:bg-obsidian/50">
      {isAIChat && messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-crimson-light to-crimson dark:from-crimson dark:to-red-800 flex items-center justify-center mb-4">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-charcoal dark:text-white mb-2">
            Chat-AI Assistant
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            Your intelligent computational assistant. Ask me anything — I analyze context and provide structured, intelligent responses.
          </p>
        </div>
      )}

      {messages.map((message) => (
        <MessageBubble key={message._id} message={message} />
      ))}

      {aiTyping && (
        <div className="flex justify-start mb-3 animate-fade-in">
          <div className="px-4 py-3 rounded-2xl bg-gradient-to-br from-crimson-light/10 to-crimson/5 dark:from-crimson/20 dark:to-crimson/10 border border-crimson-light/20 dark:border-crimson/30">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-crimson-light dark:text-crimson" />
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-crimson-light dark:bg-crimson animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-crimson-light dark:bg-crimson animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-crimson-light dark:bg-crimson animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageFeed;

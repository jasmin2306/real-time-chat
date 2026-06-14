import { useState, useEffect, useRef } from 'react';
import { Bot, RotateCcw, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { renderMarkdown } from '../../utils/helpers';

const AI_SUGGESTIONS = [
  'Explain how Socket.io works',
  'Help me write a professional email',
  'What is the MERN stack?',
  'How do I build a REST API?',
];

const AIMessage = ({ message, isUser }) => {
  if (isUser) {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[80%] bg-chat-blue text-white rounded-2xl rounded-br-sm px-4 py-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-6">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0 mt-1">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div
        className="max-w-[85%] text-sm leading-relaxed text-gray-800 dark:text-gray-200 ai-message-content"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(message.text) }}
      />
    </div>
  );
};

const StreamingMessage = ({ text }) => (
  <div className="flex gap-3 mb-6">
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0 mt-1">
      <Bot className="w-4 h-4 text-white" />
    </div>
    <div className="max-w-[85%]">
      <div
        className="text-sm leading-relaxed text-gray-800 dark:text-gray-200 ai-message-content"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
      />
      <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse ml-0.5 align-middle" />
    </div>
  </div>
);

const ChatAIPanel = () => {
  const { user } = useAuth();
  const {
    messages,
    sendMessage,
    clearAIChat,
    aiTyping,
    streamingText,
    isStreaming,
    isAIChat,
  } = useChat();

  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, aiTyping]);

  if (!isAIChat) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || aiTyping || isStreaming) return;
    sendMessage(text);
    setText('');
  };

  const handleSuggestion = (suggestion) => {
    sendMessage(suggestion);
  };

  const showWelcome = messages.length === 0 && !isStreaming && !aiTyping;

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-white dark:bg-gray-900">
      <div className="h-14 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-700 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Chat-AI</h2>
            <p className="text-xs text-green-500">
              {aiTyping ? 'Thinking...' : isStreaming ? 'Writing...' : 'Online'}
            </p>
          </div>
        </div>
        <button
          onClick={clearAIChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title="New chat"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {showWelcome ? (
          <div className="flex flex-col items-center justify-center h-full px-6 pb-20">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-6">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              How can I help you, {user.username}?
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-8 max-w-md">
              I'm Chat-AI — ask me anything. I can explain concepts, help with code, write content, and have natural conversations just like ChatGPT.
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {AI_SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => handleSuggestion(s)} className="suggestion-chip">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-6 py-6 w-full">
            {messages.map((msg) => {
              const isUser = msg.type !== 'ai';
              return <AIMessage key={msg._id} message={msg} isUser={isUser} />;
            })}

            {aiTyping && !isStreaming && (
              <div className="flex gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="flex gap-1 items-center py-3">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            {isStreaming && streamingText && <StreamingMessage text={streamingText} />}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700 shrink-0">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl px-4 py-3">
            <textarea
              ref={inputRef}
              rows={1}
              placeholder="Message Chat-AI..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={aiTyping || isStreaming}
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 resize-none focus:outline-none max-h-32"
            />
            <button
              type="submit"
              disabled={!text.trim() || aiTyping || isStreaming}
              className="p-2 rounded-lg bg-chat-blue text-white hover:bg-blue-600 disabled:opacity-40 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-center text-xs text-gray-400 mt-2">
            Chat-AI can make mistakes. Consider verifying important information.
          </p>
        </form>
      </div>
    </div>
  );
};

export default ChatAIPanel;

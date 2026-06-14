import { useState } from 'react';
import { Trash2, Bot } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { formatTime } from '../../utils/helpers';

const MessageBubble = ({ message }) => {
  const { user } = useAuth();
  const { deleteMessage, isAIChat } = useChat();
  const [showActions, setShowActions] = useState(false);

  const isOwn = message.sender._id === user._id;
  const isAIResponse = message.isAIResponse || message.type === 'ai';
  const isDeleted = message.deletedForEveryone || message.isDeleted;

  const handleDelete = () => {
    if (window.confirm('Delete this message for everyone?')) {
      deleteMessage(message._id);
    }
  };

  return (
    <div
      className={`flex ${isOwn && !isAIResponse ? 'justify-end' : 'justify-start'} mb-3 animate-slide-up`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`relative max-w-[75%] group ${isAIResponse ? 'ml-0' : ''}`}>
        {isAIResponse && (
          <div className="flex items-center gap-1.5 mb-1">
            <Bot className="w-3.5 h-3.5 text-crimson-light dark:text-crimson" />
            <span className="text-[10px] font-medium text-crimson-light dark:text-crimson uppercase tracking-wider">
              Chat-AI
            </span>
          </div>
        )}

        <div
          className={`px-4 py-2.5 rounded-2xl transition-all duration-200 ${
            isAIResponse
              ? 'bg-gradient-to-br from-crimson-light/10 to-crimson/5 dark:from-crimson/20 dark:to-crimson/10 text-charcoal dark:text-white border border-crimson-light/20 dark:border-crimson/30'
              : isOwn
              ? 'message-bubble-sent rounded-br-md'
              : 'message-bubble-received rounded-bl-md'
          } ${isDeleted ? 'opacity-60 italic' : ''}`}
        >
          {message.type === 'audio' && message.mediaUrl && (
            <audio controls src={message.mediaUrl} className="w-full max-w-xs" />
          )}
          {(message.type === 'video') && message.mediaUrl && (
            <video controls src={message.mediaUrl} className="w-full max-w-xs rounded-lg" />
          )}
          {message.type === 'image' && message.mediaUrl && (
            <img src={message.mediaUrl} alt="Attachment" className="w-full max-w-xs rounded-lg mb-1" />
          )}
          <p className="text-sm leading-relaxed break-words">
            {isDeleted ? 'This message was deleted' : message.text}
          </p>
          <p className={`text-[10px] mt-1 ${isOwn && !isAIResponse ? 'text-white/70' : 'text-gray-400'}`}>
            {formatTime(message.createdAt)}
          </p>
        </div>

        {showActions && isOwn && !isDeleted && !isAIChat && (
          <button
            onClick={handleDelete}
            className="absolute -left-8 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-white dark:bg-slate shadow-md border border-gray-200 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20"
            title="Delete for everyone"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-500" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;

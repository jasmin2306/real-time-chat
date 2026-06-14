import { Phone, Video, Bot, Sparkles } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

const ChatHeader = () => {
  const { activeChat, typingUsers, audioCallActive, setAudioCallActive, videoCallActive, setVideoCallActive, isAIChat, aiTyping } = useChat();
  const { user } = useAuth();

  if (!activeChat) return null;

  const isTyping = isAIChat ? aiTyping : typingUsers[activeChat._id];

  const getStatusText = () => {
    if (isAIChat) {
      if (aiTyping) return 'Computing response...';
      return 'Always available';
    }
    if (isTyping) return 'Typing...';
    if (activeChat.status === 'online') return 'Online';
    return 'Offline';
  };

  return (
    <header className="glass-header px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {isAIChat ? (
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-crimson-light to-crimson dark:from-crimson dark:to-red-800 chat-ai-border">
            <Bot className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="relative">
            <img
              src={activeChat.avatar}
              alt={activeChat.username}
              className="w-10 h-10 rounded-full object-cover"
            />
            {activeChat.status === 'online' && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-obsidian" />
            )}
          </div>
        )}

        <div>
          <h3 className="font-semibold text-charcoal dark:text-white flex items-center gap-1">
            {activeChat.username}
            {isAIChat && <Sparkles className="w-3.5 h-3.5 text-crimson-light dark:text-crimson" />}
          </h3>
          <p className={`text-xs ${isTyping ? 'text-crimson-light dark:text-crimson animate-pulse-soft' : 'text-gray-500 dark:text-gray-400'}`}>
            {getStatusText()}
          </p>
        </div>
      </div>

      {!isAIChat && (
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setAudioCallActive(!audioCallActive);
              if (!audioCallActive) setVideoCallActive(false);
            }}
            className={`btn-icon ${audioCallActive ? 'call-active' : ''}`}
            title="Audio call"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              setVideoCallActive(!videoCallActive);
              if (!videoCallActive) setAudioCallActive(false);
            }}
            className={`btn-icon ${videoCallActive ? 'call-active' : ''}`}
            title="Video call"
          >
            <Video className="w-5 h-5" />
          </button>
        </div>
      )}

      {(audioCallActive || videoCallActive) && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-crimson-light/10 dark:bg-crimson/10 border border-crimson-light/20 dark:border-crimson/20 text-crimson-light dark:text-crimson text-sm animate-slide-up">
          {audioCallActive ? 'Audio call active' : 'Video call active'} with {activeChat.username}
        </div>
      )}
    </header>
  );
};

export default ChatHeader;

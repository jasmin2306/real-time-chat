import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, Film, X, Image } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

const InputBar = () => {
  const { activeChat, sendMessage, sendTyping, isAIChat } = useChat();
  const [text, setText] = useState('');
  const [showAttach, setShowAttach] = useState(false);
  const [attachType, setAttachType] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const typingTimeout = useRef(null);

  useEffect(() => {
    setText('');
    setShowAttach(false);
    setAttachType(null);
    setMediaUrl('');
  }, [activeChat]);

  const handleTyping = () => {
    sendTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => sendTyping(false), 2000);
  };

  const handleSend = (e) => {
    e.preventDefault();

    if (attachType && mediaUrl.trim()) {
      sendMessage(mediaUrl, attachType, mediaUrl);
      setMediaUrl('');
      setAttachType(null);
      setShowAttach(false);
      return;
    }

    if (!text.trim()) return;
    sendMessage(text);
    setText('');
    sendTyping(false);
    clearTimeout(typingTimeout.current);
  };

  const handleAttach = (type) => {
    setAttachType(type);
    setShowAttach(true);
  };

  if (!activeChat) return null;

  return (
    <div className="glass-header px-4 py-3">
      {showAttach && (
        <div className="mb-3 p-3 rounded-xl bg-silver/80 dark:bg-slate/40 animate-slide-up">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-charcoal dark:text-white">
              Attach {attachType === 'audio' ? 'Audio' : 'Video'}
            </span>
            <button onClick={() => { setShowAttach(false); setAttachType(null); setMediaUrl(''); }} className="btn-icon p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="url"
            placeholder={`Paste ${attachType} file URL`}
            className="input-field text-sm"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
          />
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-end gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAttach(!showAttach)}
            className="btn-icon"
          >
            <Paperclip className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>

          {showAttach && !attachType && (
            <div className="absolute bottom-full left-0 mb-2 p-2 rounded-xl bg-white dark:bg-slate shadow-lg border border-gray-200 dark:border-white/10 animate-slide-up">
              <button
                type="button"
                onClick={() => handleAttach('audio')}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-sm text-charcoal dark:text-white"
              >
                <Mic className="w-4 h-4 text-crimson-light dark:text-crimson" />
                Audio
              </button>
              <button
                type="button"
                onClick={() => handleAttach('video')}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-sm text-charcoal dark:text-white"
              >
                <Film className="w-4 h-4 text-crimson-light dark:text-crimson" />
                Video
              </button>
              <button
                type="button"
                onClick={() => handleAttach('image')}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-sm text-charcoal dark:text-white"
              >
                <Image className="w-4 h-4 text-crimson-light dark:text-crimson" />
                Image
              </button>
            </div>
          )}
        </div>

        <div className="flex-1">
          <textarea
            rows={1}
            placeholder={isAIChat ? 'Ask Chat-AI anything...' : 'Type a message...'}
            className="input-field resize-none max-h-32"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (!isAIChat) handleTyping();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />
        </div>

        <button
          type="submit"
          className="btn-primary p-2.5 flex items-center justify-center"
          disabled={!text.trim() && !mediaUrl.trim()}
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

export default InputBar;

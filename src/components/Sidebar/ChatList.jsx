import { Bot, Sparkles } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { formatTime } from '../../utils/helpers';

const ChatListItem = ({ chat, isActive, onClick, isAI }) => {
  const { user, lastMessage, unreadCount } = chat;

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 hover:bg-gray-100/80 dark:hover:bg-white/5 ${
        isActive ? 'bg-gray-100 dark:bg-white/5' : ''
      }`}
    >
      <div className="relative flex-shrink-0">
        {isAI ? (
          <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-crimson-light to-crimson dark:from-crimson dark:to-red-800 ${isActive ? 'chat-ai-border' : ''}`}>
            <Bot className="w-6 h-6 text-white" />
          </div>
        ) : (
          <>
            <img
              src={user.avatar}
              alt={user.username}
              className="w-12 h-12 rounded-full object-cover"
            />
            {user.status === 'online' && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-obsidian" />
            )}
          </>
        )}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <h4 className={`font-medium truncate ${isAI ? 'text-crimson-light dark:text-crimson' : 'text-charcoal dark:text-white'}`}>
            {user.username}
            {isAI && <Sparkles className="inline w-3 h-3 ml-1 opacity-70" />}
          </h4>
          {lastMessage && (
            <span className="text-[10px] text-gray-400 flex-shrink-0 ml-2">
              {formatTime(lastMessage.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {isAI
              ? 'Intelligent assistant ready'
              : lastMessage?.text || 'Start a conversation'}
          </p>
          {unreadCount > 0 && (
            <span className="flex-shrink-0 ml-2 w-5 h-5 rounded-full bg-crimson-light dark:bg-crimson text-white text-[10px] flex items-center justify-center font-medium">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

const ChatList = () => {
  const { filteredChats, activeChat, selectChat } = useChat();
  const chats = filteredChats();

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.map((chat) => (
        <ChatListItem
          key={chat.user._id}
          chat={chat}
          isActive={activeChat?._id === chat.user._id}
          isAI={chat.isAI || chat.user.isAI}
          onClick={() => selectChat(chat.user)}
        />
      ))}

      {chats.length === 0 && (
        <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
          No chats found
        </div>
      )}
    </div>
  );
};

export default ChatList;

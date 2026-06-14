import { Search } from 'lucide-react';
import { Bot } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

const UserItem = ({ user, isActive, isAI, onClick }) => (
  <div
    onClick={onClick}
    className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
  >
    {isAI ? (
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0">
        <Bot className="w-5 h-5 text-white" />
      </div>
    ) : (
      <div className="relative shrink-0">
        <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover" />
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900 ${
            user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      </div>
    )}
    <span className={`text-sm font-medium truncate ${isAI ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-gray-100'}`}>
      {user.username}
    </span>
  </div>
);

const Sidebar = () => {
  const { searchQuery, setSearchQuery, filteredChats, otherUsers, activeChat, selectChat } = useChat();

  const chats = filteredChats();
  const others = otherUsers();

  return (
    <aside className="w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col h-full shrink-0">
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="chat-input pl-10 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pb-1">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Chats
          </h3>
        </div>

        {chats.map((chat) => (
          <UserItem
            key={chat.user._id}
            user={chat.user}
            isAI={chat.isAI || chat.user.isAI}
            isActive={activeChat?._id === chat.user._id}
            onClick={() => selectChat(chat.user)}
          />
        ))}

        {others.length > 0 && (
          <>
            <div className="px-4 pt-4 pb-1">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Other Users
              </h3>
            </div>

            {others.map((u) => (
              <UserItem
                key={u._id}
                user={u}
                isActive={activeChat?._id === u._id}
                onClick={() => selectChat(u)}
              />
            ))}
          </>
        )}

        {chats.length <= 1 && others.length === 0 && (
          <p className="px-4 py-6 text-sm text-gray-400 text-center">
            No other users online yet. Register another account to chat.
          </p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

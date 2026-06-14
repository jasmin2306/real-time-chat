import { Search } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

const SearchBar = () => {
  const { searchQuery, setSearchQuery } = useChat();

  return (
    <div className="px-4 py-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search chats or users..."
          className="input-field pl-10 text-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
    </div>
  );
};

export default SearchBar;

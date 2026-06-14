import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ChatProvider, useChat } from './context/ChatContext';
import AuthPage from './components/Auth/AuthPage';
import AppHeader from './components/Layout/AppHeader';
import Sidebar from './components/Sidebar/Sidebar';
import ChatWindow from './components/ChatWindow/ChatWindow';
import ChatAIPanel from './components/ChatAI/ChatAIPanel';
import { Loader2 } from 'lucide-react';

const MainContent = () => {
  const { isAIChat } = useChat();

  return (
    <div className="flex flex-1 min-h-0">
      <Sidebar />
      {isAIChat ? <ChatAIPanel /> : <ChatWindow />}
    </div>
  );
};

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-chat-blue" />
      </div>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <SocketProvider>
      <ChatProvider>
        <div className="h-screen flex flex-col overflow-hidden">
          <AppHeader />
          <MainContent />
        </div>
      </ChatProvider>
    </SocketProvider>
  );
};

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </ThemeProvider>
);

export default App;

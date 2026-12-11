import { AppProvider } from './context/AppProvider.jsx';
import { useAppState } from './context/useApp.js';
import ThemeToggle from './components/ThemeToggle.jsx';
import TabBar from './components/TabBar.jsx';
import EvidenceGrid from './components/EvidenceGrid.jsx';
import ReelsFeed from './components/ReelsFeed.jsx';
import ChatRoom from './components/ChatRoom.jsx';
import AgentPanel from './components/AgentPanel.jsx';
import { useWebMcpTools } from './hooks/useWebMcpTools.js';
import { useWebMcpRegistry } from './agent/useWebMcpRegistry.js';

function Shell() {
  const { activeTab } = useAppState();
  useWebMcpTools();
  useWebMcpRegistry();
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu</h1>
        <ThemeToggle />
      </header>
      <TabBar />
      <main id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="app-main">
        {activeTab === 'evidence' && <EvidenceGrid />}
        {activeTab === 'reels' && <ReelsFeed />}
        {activeTab === 'chat' && <ChatRoom />}
      </main>
      <AgentPanel />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

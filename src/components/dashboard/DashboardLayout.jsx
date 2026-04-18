import { useGame } from '../../context/GameContext';
import StatusBar from '../hud/StatusBar';
import EventToast from '../hud/EventToast';
import WorldMap3D from '../map/WorldMap3D';
import Sidebar from './Sidebar';
import ContractPanel from './ContractPanel';
import EventFeed from './EventFeed';
import OilPriceChart from './OilPriceChart';

function SidebarTabs() {
  const { state, actions } = useGame();
  const contractCount = (state.pendingContracts?.length || 0) + (state.activeContracts?.length || 0);

  return (
    <div className="flex border-b border-navy-700 bg-navy-900 shrink-0">
      <button
        onClick={() => actions.setSidebarTab('region')}
        className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider transition-colors cursor-pointer border-b-2 ${
          state.sidebarTab === 'region'
            ? 'text-amber-500 border-amber-500 bg-navy-800/50'
            : 'text-navy-400 border-transparent hover:text-white'
        }`}
      >
        REGION
      </button>
      <button
        onClick={() => actions.setSidebarTab('contracts')}
        className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider transition-colors cursor-pointer border-b-2 relative ${
          state.sidebarTab === 'contracts'
            ? 'text-amber-500 border-amber-500 bg-navy-800/50'
            : 'text-navy-400 border-transparent hover:text-white'
        }`}
      >
        CONTRACTS
        {contractCount > 0 && (
          <span className="absolute top-1 right-3 w-4 h-4 bg-blue-500/80 text-[8px] text-white flex items-center justify-center font-bold">
            {contractCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default function DashboardLayout() {
  const { state } = useGame();

  return (
    <div className="h-full flex flex-col bg-navy-950 animate-fade-in">
      <StatusBar />

      <div className="flex-1 flex min-h-0">
        {/* Left: Map + Chart */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 min-h-0 border-b border-navy-700">
            <WorldMap3D />
          </div>
          <div className="h-[180px] shrink-0 border-b border-navy-700">
            <OilPriceChart />
          </div>
          <div className="h-[100px] shrink-0">
            <EventFeed />
          </div>
        </div>

        {/* Right: Sidebar with tabs */}
        <div className="w-[320px] shrink-0 border-l border-navy-700 flex flex-col">
          <SidebarTabs />
          <div className="flex-1 overflow-y-auto">
            {state.sidebarTab === 'region' ? <Sidebar /> : <ContractPanel />}
          </div>
        </div>
      </div>

      <EventToast />
    </div>
  );
}

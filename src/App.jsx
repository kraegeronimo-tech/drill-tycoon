import { GameProvider, useGame } from './context/GameContext';
import BootSequence from './components/landing/BootSequence';
import MainMenu from './components/landing/MainMenu';
import DashboardLayout from './components/dashboard/DashboardLayout';
import GameOver from './components/GameOver';
import Leaderboard from './components/Leaderboard';

function GameRouter() {
  const { state } = useGame();

  switch (state.phase) {
    case 'boot':
      return <BootSequence />;
    case 'menu':
      return <MainMenu />;
    case 'playing':
      return <DashboardLayout />;
    case 'gameover':
      return <GameOver />;
    case 'leaderboard':
      return <Leaderboard />;
    default:
      return <MainMenu />;
  }
}

export default function App() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}

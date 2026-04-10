import { createBrowserRouter } from 'react-router';
import Root from './Root';
import MainScreen from './components/MainScreen';
import CandidateManagement from './components/CandidateManagement';
import VotingScreen from './components/VotingScreen';
import ResultsScreen from './components/ResultsScreen';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: MainScreen },
      { path: 'candidatos', Component: CandidateManagement },
      { path: 'votar', Component: VotingScreen },
      { path: 'resultados', Component: ResultsScreen },
    ],
  },
]);

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './hooks/useProgress';
import { CurriculumPage } from './routes/CurriculumPage';
import { ExamHubPage } from './routes/ExamHubPage';
import { HomePage } from './routes/HomePage';
import { ProgressPage } from './routes/ProgressPage';
import { SolidsExplorerPage } from './routes/SolidsExplorerPage';
import { TrainingPage } from './routes/TrainingPage';

export function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/e8" element={<ExamHubPage key="e8" exam="e8" />} />
          <Route path="/e8/cwicz" element={<ExamHubPage key="e8-cwicz" exam="e8" initialSubTab="cwicz" />} />
          <Route path="/matura" element={<ExamHubPage key="matura" exam="matura" />} />
          <Route path="/matura/cwicz" element={<ExamHubPage key="matura-cwicz" exam="matura" initialSubTab="cwicz" />} />
          <Route path="/nauka/:nodeId" element={<CurriculumPage />} />
          <Route path="/trening/:topicId" element={<TrainingPage />} />
          <Route path="/bryly" element={<SolidsExplorerPage />} />
          <Route path="/postepy" element={<ProgressPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  );
}
export default App;

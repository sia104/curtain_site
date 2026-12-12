import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { FabricsPage } from './pages/FabricsPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { MeasuringPage } from './pages/MeasuringPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StudioPage } from './pages/StudioPage';
import { SubmitPage } from './pages/SubmitPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="studio" element={<StudioPage />} />
        <Route path="fabrics" element={<FabricsPage />} />
        <Route path="measuring" element={<MeasuringPage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="submit" element={<SubmitPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/navigation/AppShell';

const HomePage = lazy(() => import('./pages/HomePage'));
const CameraPage = lazy(() => import('./pages/CameraPage'));
const ARStudioPage = lazy(() => import('./pages/ARStudioPage'));
const FiltersPage = lazy(() => import('./pages/FiltersPage'));
const EditorPage = lazy(() => import('./pages/EditorPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function PageLoader() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
      Loading SnapStudio...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/camera" element={<CameraPage />} />
            <Route path="/ar-studio" element={<ARStudioPage />} />
            <Route path="/filters" element={<FiltersPage />} />
            <Route path="/editor" element={<EditorPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

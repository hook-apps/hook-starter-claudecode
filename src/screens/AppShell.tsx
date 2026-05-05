import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Home from './Home';
import PostAuthEffects from './PostAuthEffects';
import { AppDataProvider } from '../context/AppDataContext';

/**
 * Authenticated tree. Mounted by `<AppRoot>` AFTER AuthGate flips.
 *
 * G17: BrowserRouter basename matches shell mount point (/app/__SLUG__/).
 * G37: pre-auth URLs get redirect routes BEFORE the wildcard NotFound,
 *      so a user landing on /signup post-auth doesn't see NotFound.
 */
export default function AppShell() {
  return (
    <BrowserRouter basename="/app/__SLUG__">
      <Toaster position="top-center" richColors />
      <AppDataProvider>
        <PostAuthEffects />
        <Routes>
          <Route path="/" element={<Home />} />
          {/* G37 — pre-auth URLs redirect to authed home */}
          <Route path="/signup" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signin" element={<Navigate to="/" replace />} />
          <Route path="/forgot" element={<Navigate to="/" replace />} />
          <Route path="/reset" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </AppDataProvider>
    </BrowserRouter>
  );
}

import { useEffect, useMemo } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DemoProvider, useDemo } from './state/store';
import { FeedbackProvider } from './components/ui';
import { DemoToolbar } from './components/DemoToolbar';
import { accentTokens } from './lib/color';
import CandidatePage from './candidate/CandidatePage';
import StudioPage from './studio/StudioPage';
import PrintPage from './print/PrintPage';

function Theme() {
  const { pkg } = useDemo();
  const tokens = useMemo(() => accentTokens(pkg.accent), [pkg.accent]);
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(tokens).forEach(([k, v]) => root.style.setProperty(k, v));
  }, [tokens]);
  return null;
}

function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-28 text-center">
      <p className="kicker text-accent-strong">Page not found</p>
      <h1 className="mt-3 text-4xl">This page isn’t part of the package.</h1>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/welcome/alex" className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 font-semibold text-ivory">
          Candidate package
        </Link>
        <Link to="/studio" className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong px-5 font-semibold">
          Recruiter studio
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  // The studio embeds the candidate package in an iframe with ?preview=1.
  const preview = params.get('preview') === '1';
  const isPrint = location.pathname.startsWith('/print');
  return (
    <DemoProvider preview={preview}>
      <FeedbackProvider>
        <Theme />
        <Routes>
          <Route path="/" element={<Navigate to="/studio" replace />} />
          <Route path="/welcome" element={<Navigate to="/welcome/alex" replace />} />
          <Route path="/welcome/:slug" element={<CandidatePage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/print/:doc" element={<PrintPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {!preview && !isPrint && <DemoToolbar />}
      </FeedbackProvider>
    </DemoProvider>
  );
}

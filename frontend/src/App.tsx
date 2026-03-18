import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import PricingWorkbench from './pages/PricingWorkbench';
import HITLQueue from './pages/HITLQueue';
import DealHistory from './pages/DealHistory';
import HowItWorks from './pages/HowItWorks';
import './index.css';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* ── Top Nav Bar (Salesforce-style) ── */}
        <header className="bg-dll-navy text-white shadow-lg sticky top-0 z-50">
          <div className="max-w-screen-xl mx-auto px-6 py-0 flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="bg-dll-orange rounded px-2 py-1 text-xs font-bold tracking-widest">DLL</div>
              <span className="text-sm font-semibold tracking-wide">Advanced Pricing Engine</span>
              <span className="text-xs text-gray-400 ml-2 hidden md:inline">Powered by AWS Bedrock · Claude Sonnet 4</span>
            </div>
            <nav className="flex gap-1">
              {[
                { to: '/',             label: 'Pricing Workbench' },
                { to: '/hitl',         label: 'HITL Queue' },
                { to: '/history',      label: 'Deal History' },
                { to: '/how-it-works', label: 'How it Works' },
              ].map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-4 text-sm font-medium border-b-2 transition-colors ${
                      isActive
                        ? 'border-dll-orange text-white'
                        : 'border-transparent text-gray-300 hover:text-white hover:border-gray-400'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main className="flex-1 max-w-screen-xl mx-auto w-full px-6 py-6">
          <Routes>
            <Route path="/"             element={<PricingWorkbench />} />
            <Route path="/hitl"         element={<HITLQueue />} />
            <Route path="/history"      element={<DealHistory />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
          </Routes>
        </main>

        <footer className="text-center text-xs text-gray-400 py-3 border-t border-gray-200">
          DLL Advanced Pricing Engine · Demo Build · Confidential
        </footer>
      </div>
    </Router>
  );
}

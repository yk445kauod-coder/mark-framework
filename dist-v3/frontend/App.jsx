
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Catalog from './pages/Catalog';
import Index from './pages/Index';

function App() {
  return (
    <Router>
      <div className="mark-app">
        <Routes>
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/" element={<Index />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
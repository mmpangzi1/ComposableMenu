import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PageList from './pages/PageList';
import EditorPage from './pages/EditorPage';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PageList />} />
        <Route path="/editor/:pageId" element={<EditorPage />} />
      </Routes>
    </Router>
  );
}

export default App;
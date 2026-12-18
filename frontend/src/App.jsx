import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HotelListPage from './pages/HotelListPage';
import HotelFormPage from './pages/HotelFormPage';
import HotelDetailPage from './pages/HotelDetailPage';
import AboutPage from './pages/AboutPage';

function App() {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [resetCount, setResetCount] = useState(0);

  const handleSearchSubmit = () => {
    setSearchQuery(searchInput.trim());
  };

  const handleResetSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    setResetCount((prev) => prev + 1);
  };

  return (
    <div className="app-wrapper">
      <Navbar onResetHome={handleResetSearch} />

      <div className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <HotelListPage
                searchInput={searchInput}
                searchQuery={searchQuery}
                resetCount={resetCount}
                onSearchChange={setSearchInput}
                onSearchSubmit={handleSearchSubmit}
                onResetSearch={handleResetSearch}
              />
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/add-hotel" element={<HotelFormPage />} />
          <Route path="/edit-hotel/:id" element={<HotelFormPage />} />
          <Route path="/hotels/:id" element={<HotelDetailPage />} />
        </Routes>
      </div>

      <Footer />
    </div>
  );
}

export default App;

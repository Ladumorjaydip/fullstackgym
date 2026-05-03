import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import Main from './Components/Main';
import Dashboard from './pages/Dashboard';
import Login from './Login';
import Signup from './Components/Signup';
import Trainers from './Components/Trainers';
import Programs from './Components/Programs';
import Profile from './pages/Profile';
import TrainerManagement from './pages/TrainerManagement';
import MemberManagement from './pages/MemberManagement';
import BookingHistory from './pages/BookingHistory';
import OwnerManagement from './pages/OwnerManagement';
import TrainerPlans from './pages/TrainerPlans';
import PlansPage from './pages/PlansPage';
import MySubscriptions from './pages/MySubscriptions';
import FitBot from './Components/FitBot';
import RevenueChatBot from './Components/RevenueChatBot';

function App() {
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();
  const isMemberOrPublic = !user || user.role === 'member';
  const isStaff = user && (user.role === 'owner' || user.role === 'admin' || user.role === 'trainer');

  return (
    <ThemeProvider>
      <BrowserRouter>
        {/* Fixed top navbar */}
        <Navbar />

        {/* Main content — padded below navbar via page-wrap */}
        <div className="page-wrap" style={{ display: 'flex', flexDirection: 'column' }}>
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/"                 element={<Main />} />
              <Route path="/dashboard"        element={<Dashboard />} />
              <Route path="/trainer"          element={<Trainers />} />
              <Route path="/program"          element={<Programs />} />
              <Route path="/login"            element={<Login />} />
              <Route path="/signup"           element={<Signup />} />
              <Route path="/profile"          element={<Profile />} />
              <Route path="/manage-trainers"  element={<TrainerManagement />} />
              <Route path="/manage-members"   element={<MemberManagement />} />
              <Route path="/manage-owners"    element={<OwnerManagement />} />
              <Route path="/trainer-plans"    element={<TrainerPlans />} />
              <Route path="/plans"            element={<PlansPage />} />
              <Route path="/subscriptions"    element={<MySubscriptions />} />
              <Route path="/history"          element={<BookingHistory />} />
            </Routes>
          </main>
          <Footer />
        </div>

        {/* Global Floating Bots — role-based */}
        {isMemberOrPublic && <FitBot />}
        {isStaff && <RevenueChatBot />}
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

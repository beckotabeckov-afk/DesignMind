import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import AuthModal from './AuthModal';
import AccountModal from './AccountModal';
import InspirationFeed from './InspirationFeed';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleStartQuiz = () => {
    if (auth.currentUser) {
      navigate('/quiz/1');
    } else {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center text-white">
      <div className="absolute inset-0 bg-[#8D7B68] z-0" />
      <div className="absolute inset-0 bg-black/30 z-10" />
      
      <header className="absolute top-0 w-full p-4 md:p-8 flex justify-between items-center z-30">
        <h1 className="text-xl md:text-2xl font-bold">DesignMind</h1>
        <div className="flex items-center gap-2 md:space-x-4 text-xs md:text-base">
          {user ? (
            <button onClick={() => { console.log("Account button clicked"); setIsAccountModalOpen(true); }} className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity bg-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full">
              <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-white text-black flex items-center justify-center font-bold shadow-lg text-xs">
                {user.email?.[0].toUpperCase()}
              </div>
              <span className="font-bold">Аккаунт</span>
            </button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="hover:underline">Вход</button>
          )}
          <button className="hover:underline">Планы</button>
        </div>
      </header>

      <main className="relative z-20 text-center space-y-6 md:space-y-8 pt-24 md:pt-32 px-4">
        <h2 className="text-4xl md:text-6xl font-bold leading-tight">Осознайте свои предпочтения с помощью брифа</h2>
        <button 
          onClick={handleStartQuiz}
          className="bg-orange-500 text-white px-8 md:px-12 py-4 md:py-6 rounded-full font-bold shadow-2xl hover:bg-orange-600 transition-all"
        >
          Пройти бриф
        </button>
      </main>

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}
      {isAccountModalOpen && <AccountModal onClose={() => setIsAccountModalOpen(false)} />}
      
      <div className="w-full mt-20">
        <InspirationFeed />
      </div>
    </div>
  );
};

export default LandingPage;

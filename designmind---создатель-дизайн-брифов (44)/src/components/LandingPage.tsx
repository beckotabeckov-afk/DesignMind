import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import AuthModal from './AuthModal';
import InspirationFeed from './InspirationFeed';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleStartQuiz = () => {
    if (auth.currentUser) {
      navigate('/quizzes');
    } else {
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center text-white">
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover z-0"
        src="https://www.w3schools.com/howto/rain.mp4"
      />
      <div className="absolute inset-0 bg-black/50 z-10" />
      
      <header className="absolute top-0 w-full p-8 flex justify-between items-center z-20">
        <h1 className="text-2xl font-bold">DesignMind</h1>
        <div className="space-x-4">
          <button onClick={() => setIsAuthModalOpen(true)} className="hover:underline">Вход / Регистрация</button>
          <button className="hover:underline">Планы</button>
        </div>
      </header>

      <main className="relative z-20 text-center space-y-8 pt-32">
        <h2 className="text-6xl font-bold">Осознайте свои предпочтения с помощью брифа</h2>
        <button 
          onClick={handleStartQuiz}
          className="bg-orange-500 text-white px-12 py-6 rounded-full font-bold shadow-2xl hover:bg-orange-600 transition-all"
        >
          Пройти бриф
        </button>
      </main>

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}
      
      <div className="w-full mt-20">
        <InspirationFeed />
      </div>
    </div>
  );
};

export default LandingPage;

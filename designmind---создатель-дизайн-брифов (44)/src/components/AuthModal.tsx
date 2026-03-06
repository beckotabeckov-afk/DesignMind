import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onClose();
      navigate('/quizzes');
    } catch (error) {
      console.error(error);
      alert('Ошибка авторизации');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black text-2xl font-bold">×</button>
        <h2 className="text-2xl font-bold mb-6 text-[#2C3E50]">{isLogin ? 'Вход' : 'Регистрация'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full p-4 border rounded-xl" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" className="w-full p-4 border rounded-xl" required />
          <button type="submit" className="w-full bg-[#2C3E50] text-white p-4 rounded-xl font-bold hover:bg-black transition-all">
            {isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
          <button type="button" onClick={() => setIsLogin(!isLogin)} className="w-full text-gray-500 hover:text-[#2C3E50] text-sm">
            {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Есть аккаунт? Войти'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;

import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, fetchSignInMethodsForEmail, sendEmailVerification } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGoogleAuth = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onClose();
      navigate('/quiz/1');
    } catch (error: any) {
      console.error("Google Auth error:", error);
      if (error.code === 'auth/popup-closed-by-user') {
        setError('Окно авторизации было закрыто. Пожалуйста, попробуйте снова.');
      } else if (error.code === 'auth/popup-blocked') {
        setError('Всплывающее окно заблокировано. Пожалуйста, разрешите всплывающие окна в настройках Safari.');
      } else {
        setError(error.message);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("handleSubmit clicked, isLogin:", isLogin);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const methods = await fetchSignInMethodsForEmail(auth, email);
        if (methods.length > 0) {
          setError('Аккаунт с такой почтой уже существует');
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        alert('Письмо с подтверждением отправлено на ваш email');
      }
      console.log("Auth successful");
      onClose();
      navigate('/quiz/1');
    } catch (error: any) {
      console.error("Auth error:", error);
      setError(error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black text-2xl font-bold">×</button>
        <h2 className="text-2xl font-bold mb-6 text-[#2C3E50]">
          {isLogin ? 'Вход' : 'Регистрация'}
        </h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full p-4 border rounded-xl text-black" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" className="w-full p-4 border rounded-xl text-black" required />
          <button type="submit" className="w-full bg-[#2C3E50] text-white p-4 rounded-xl font-bold hover:bg-black transition-all">
            {isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
          <button type="button" onClick={handleGoogleAuth} className="w-full bg-white border border-gray-300 p-4 rounded-xl font-bold text-black hover:bg-gray-50 transition-all">
            Войти с Google
          </button>
          <div className="flex justify-between text-sm">
            <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-gray-500 hover:text-[#2C3E50]">
              {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Есть аккаунт? Войти'}
            </button>
            <button type="button" className="text-gray-500 hover:text-[#2C3E50]">Забыли пароль?</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;

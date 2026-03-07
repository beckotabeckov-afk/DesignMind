import React from 'react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

interface AccountModalProps {
  onClose: () => void;
}

const AccountModal: React.FC<AccountModalProps> = ({ onClose }) => {
  const user = auth.currentUser;

  const handleLogout = async () => {
    await signOut(auth);
    onClose();
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black text-2xl font-bold">×</button>
        <h2 className="text-2xl font-bold mb-6 text-[#2C3E50]">Аккаунт</h2>
        <div className="space-y-4 mb-8">
          <p className="text-gray-600">Email: <span className="font-bold">{user?.email}</span></p>
          <p className="text-gray-600">ID: <span className="font-mono text-xs">{user?.uid}</span></p>
        </div>
        <button 
          onClick={handleLogout} 
          className="w-full bg-red-50 text-red-600 p-4 rounded-xl font-bold hover:bg-red-100 transition-all"
        >
          Выйти
        </button>
      </div>
    </div>
  );
};

export default AccountModal;

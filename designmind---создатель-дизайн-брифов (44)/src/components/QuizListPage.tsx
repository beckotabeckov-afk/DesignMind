import React from 'react';
import { useNavigate } from 'react-router-dom';

const QuizListPage: React.FC = () => {
  const navigate = useNavigate();
  // Here we would list the quizzes
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Список квизов</h1>
      <button onClick={() => navigate('/quiz/1')} className="bg-blue-500 text-white p-2 rounded">
        Пройти квиз 1
      </button>
    </div>
  );
};

export default QuizListPage;

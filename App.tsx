
import React, { useState, useEffect, useCallback } from 'react';
import { Difficulty, Topic, MathProblem, Feedback } from './types';
import { generateMathProblem } from './services/geminiService';
import { CheckCircleIcon, XCircleIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Easy);
  const [topic, setTopic] = useState<Topic>(Topic.Addition);
  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [score, setScore] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  
  const fetchNewProblem = useCallback(async () => {
    setIsLoading(true);
    setFeedback(null);
    setUserAnswer('');
    setShowAnswer(false);
    const problem = await generateMathProblem(difficulty, topic);
    setCurrentProblem(problem);
    setIsLoading(false);
  }, [difficulty, topic]);

  useEffect(() => {
    fetchNewProblem();
  }, [fetchNewProblem]);

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;

    const answerNum = parseInt(userAnswer, 10);
    if (currentProblem && answerNum === currentProblem.answer) {
      setFeedback({ message: 'Awesome! That\'s correct!', type: 'correct' });
      setScore(s => s + 1);
    } else {
      setFeedback({ message: 'Not quite, let\'s try another one!', type: 'incorrect' });
    }
    setShowAnswer(true);
  };
  
  const handleNextProblem = () => {
    fetchNewProblem();
  };

  const getFeedbackUI = () => {
    if (!feedback) return null;

    const baseClasses = 'flex items-center justify-center space-x-3 p-4 rounded-lg text-white font-bold text-xl my-4 transition-all duration-300 transform scale-100';
    if (feedback.type === 'correct') {
      return (
        <div className={`${baseClasses} bg-gradient-to-r from-green-400 to-brand-success shadow-lg`}>
          <CheckCircleIcon className="w-8 h-8" />
          <span>{feedback.message}</span>
        </div>
      );
    }
    if (feedback.type === 'incorrect') {
      return (
        <div className={`${baseClasses} bg-gradient-to-r from-red-400 to-brand-danger shadow-lg`}>
          <XCircleIcon className="w-8 h-8" />
          <span>{feedback.message} The correct answer was: {currentProblem?.answer}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-yellow-100 font-sans text-brand-dark flex flex-col items-center p-4">
      <header className="w-full max-w-3xl mx-auto text-center my-8">
         <div className="flex items-center justify-center gap-3">
             <SparklesIcon className="w-12 h-12 text-brand-primary"/>
             <h1 className="text-5xl font-extrabold text-brand-primary tracking-tight">Math Whiz Kids</h1>
         </div>
        <p className="text-lg text-gray-600 mt-2">Let's make learning math fun!</p>
      </header>
      
      <main className="w-full max-w-xl mx-auto bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-lg-intense flex-grow">
        {/* Settings */}
        <div className="flex justify-center gap-4 md:gap-8 mb-8 flex-wrap">
          <div className="flex flex-col items-center">
            <label htmlFor="topic" className="text-sm font-bold mb-1 text-gray-600">Topic</label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as Topic)}
              className="p-2 rounded-lg border-2 border-brand-secondary focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition"
              disabled={isLoading}
            >
              {Object.values(Topic).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex flex-col items-center">
            <label htmlFor="difficulty" className="text-sm font-bold mb-1 text-gray-600">Difficulty</label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="p-2 rounded-lg border-2 border-brand-secondary focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition"
              disabled={isLoading}
            >
              {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="text-right mb-4 font-bold text-xl text-brand-primary">
            Score: <span className="text-brand-secondary">{score}</span>
        </div>
        
        {/* Problem Area */}
        <div className="bg-brand-light p-6 rounded-xl min-h-[120px] flex items-center justify-center text-center shadow-inner">
          {isLoading ? (
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brand-primary"></div>
          ) : (
            <p className="text-2xl md:text-3xl font-medium leading-relaxed">{currentProblem?.problem}</p>
          )}
        </div>

        {getFeedbackUI()}

        {/* Answer Form */}
        {!showAnswer && !isLoading && (
          <form onSubmit={handleAnswerSubmit} className="mt-6 flex flex-col sm:flex-row gap-4 items-center">
            <input
              type="number"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Your answer..."
              className="w-full text-center text-2xl p-4 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition shadow-sm"
              aria-label="Math problem answer"
            />
            <button
              type="submit"
              className="w-full sm:w-auto bg-brand-primary text-white font-bold text-xl px-8 py-4 rounded-lg shadow-md hover:bg-blue-600 transition transform hover:scale-105 active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={!userAnswer.trim()}
            >
              Check!
            </button>
          </form>
        )}
        
        {showAnswer && !isLoading && (
            <div className="mt-6 flex justify-center">
                <button
                    onClick={handleNextProblem}
                    className="w-full sm:w-auto bg-brand-secondary text-white font-bold text-xl px-8 py-4 rounded-lg shadow-md hover:bg-orange-500 transition transform hover:scale-105 active:scale-95"
                >
                    Next Question →
                </button>
            </div>
        )}

      </main>

      <footer className="text-center text-gray-500 py-6">
        <p>Powered by Gemini & React</p>
      </footer>
    </div>
  );
};

export default App;

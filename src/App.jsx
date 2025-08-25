import React, { useState } from "react";
import "./App.css";

function App() {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState("translator"); // translator, learning, test
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);

  // Learning words dataset
  const allLearningWords = [
    { kannada: "ಶುಭೋದಯ", english: "Good Morning", pronunciation: "Shubhodaya" },
    { kannada: "ಧನ್ಯವಾದ", english: "Thank You", pronunciation: "Dhanyavaada" },
    { kannada: "ನಮಸ್ಕಾರ", english: "Hello", pronunciation: "Namaskara" },
    { kannada: "ಹೇಗಿದ್ದೀರಿ?", english: "How are you?", pronunciation: "Hegiddiri?" },
    { kannada: "ಸರ್ರಿ", english: "Sorry", pronunciation: "Sorry" },
    { kannada: "ದಯವಿಟ್ಟು", english: "Please", pronunciation: "Dayavittu" },
    { kannada: "ಶುಭ ರಾತ್ರಿ", english: "Good Night", pronunciation: "Shubha Raatri" },
    { kannada: "ನೀರು", english: "Water", pronunciation: "Neeru" },
    { kannada: "ಊಟ", english: "Food/Meal", pronunciation: "Oota" },
    { kannada: "ಮನೆ", english: "House/Home", pronunciation: "Mane" },
    { kannada: "ಪುಸ್ತಕ", english: "Book", pronunciation: "Pustaka" },
    { kannada: "ಹೂವು", english: "Flower", pronunciation: "Hoovu" },
    { kannada: "ಸೂರ್ಯ", english: "Sun", pronunciation: "Soorya" },
    { kannada: "ಚಂದ್ರ", english: "Moon", pronunciation: "Chandra" },
    { kannada: "ಮಳೆ", english: "Rain", pronunciation: "Male" }
  ];

  // Test questions dataset
  const allTestQuestions = [
    {
      question: "What does 'ಶುಭೋದಯ' mean in English?",
      options: ["Good Night", "Good Morning", "Thank You", "Hello"],
      correct: 1
    },
    {
      question: "What does 'ಧನ್ಯವಾದ' mean in English?",
      options: ["Sorry", "Please", "Thank You", "Welcome"],
      correct: 2
    },
    {
      question: "What does 'ನಮಸ್ಕಾರ' mean in English?",
      options: ["Goodbye", "Hello", "Good Morning", "Good Night"],
      correct: 1
    },
    {
      question: "What does 'ನೀರು' mean in English?",
      options: ["Fire", "Water", "Air", "Earth"],
      correct: 1
    },
    {
      question: "What does 'ಮನೆ' mean in English?",
      options: ["School", "Office", "House", "Shop"],
      correct: 2
    },
    {
      question: "What does 'ಊಟ' mean in English?",
      options: ["Sleep", "Food", "Work", "Play"],
      correct: 1
    },
    {
      question: "What does 'ಪುಸ್ತಕ' mean in English?",
      options: ["Pen", "Paper", "Book", "Pencil"],
      correct: 2
    },
    {
      question: "What does 'ಹೂವು' mean in English?",
      options: ["Tree", "Leaf", "Fruit", "Flower"],
      correct: 3
    },
    {
      question: "What does 'ಸೂರ್ಯ' mean in English?",
      options: ["Moon", "Sun", "Star", "Cloud"],
      correct: 1
    },
    {
      question: "What does 'ಮಳೆ' mean in English?",
      options: ["Snow", "Wind", "Rain", "Storm"],
      correct: 2
    }
  ];

  const [currentLearningWords, setCurrentLearningWords] = useState(allLearningWords.slice(0, 4));
  const [currentTestQuestions, setCurrentTestQuestions] = useState(allTestQuestions.slice(0, 5));

  const translateText = async () => {
    // Clear previous message
    setMessage(null);

    if (!inputText.trim()) {
      setMessage("Please enter Kannada text.");
      return;
    }

    setLoading(true);
    setTranslatedText("");

    try {
      // Method 1: Using unofficial Google Translate API
      await translateWithGoogleAPI();
    } catch (error) {
      console.log("Google API failed, trying alternative method...");
      try {
        // Method 2: Using MyMemory API (backup)
        await translateWithMyMemory();
      } catch (backupError) {
        setTranslatedText(`❌ Translation failed: ${backupError.message}`);
      }
    }
    
    setLoading(false);
  };

  const translateWithGoogleAPI = async () => {
    const text = encodeURIComponent(inputText);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=kn&tl=en&dt=t&q=${text}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result && result[0] && result[0][0] && result[0][0][0]) {
      setTranslatedText(result[0][0][0]);
    } else {
      throw new Error("Invalid response format");
    }
  };

  const translateWithMyMemory = async () => {
    const encodedText = encodeURIComponent(inputText);
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=kn|en`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result && result.responseData && result.responseData.translatedText) {
      setTranslatedText(result.responseData.translatedText);
    } else {
      throw new Error("Translation failed");
    }
  };

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const reshuffleLearningWords = () => {
    const shuffled = shuffleArray(allLearningWords);
    setCurrentLearningWords(shuffled.slice(0, 4));
  };

  const reshuffleTestQuestions = () => {
    const shuffled = shuffleArray(allTestQuestions);
    setCurrentTestQuestions(shuffled.slice(0, 5));
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleAnswerSelect = (optionIndex) => {
    if (selectedAnswer !== null) return; // Prevent multiple selections
    
    setSelectedAnswer(optionIndex);
    setShowResult(true);
    
    const isCorrect = optionIndex === currentTestQuestions[currentQuestionIndex].correct;
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    } else {
      setWrongAnswers(prev => prev + 1);
    }

    // Auto advance to next question after 2 seconds
    setTimeout(() => {
      if (currentQuestionIndex < currentTestQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      }
    }, 2000);
  };

  const resetTest = () => {
    setCorrectAnswers(0);
    setWrongAnswers(0);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const switchView = (view) => {
    setCurrentView(view);
    setMenuOpen(false);
  };

  const renderTranslator = () => (
    <div className="translator-section">
      <textarea
        placeholder="Enter Kannada text..."
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <button onClick={translateText} disabled={loading}>
        {loading ? "Translating..." : "Translate"}
      </button>
      <h2>English Translation:</h2>
      <div className="output">
        {message ? <div className="message">{message}</div> : translatedText}
      </div>
    </div>
  );

  const renderLearning = () => (
    <div className="learning-section">
      <div className="section-header">
        <h2>📚 Learning Mode</h2>
        <button className="reshuffle-btn" onClick={reshuffleLearningWords}>
          🔀 Reshuffle
        </button>
      </div>
      <div className="learning-cards">
        {currentLearningWords.map((word, index) => (
          <div key={`${word.kannada}-${index}`} className="word-card">
            <div className="kannada-word">{word.kannada}</div>
            <div className="english-word">{word.english}</div>
            <div className="pronunciation">{word.pronunciation}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTest = () => (
    <div className="test-section">
      <div className="section-header">
        <h2>🧠 Test Your Knowledge</h2>
        <div className="test-controls">
          <button className="reshuffle-btn" onClick={reshuffleTestQuestions}>
            🔀 Reshuffle
          </button>
          <button className="reset-btn" onClick={resetTest}>
            🔄 Reset Score
          </button>
        </div>
      </div>
      
      <div className="test-progress">
        Question {currentQuestionIndex + 1} of {currentTestQuestions.length}
      </div>

      <div className="test-card">
        <div className="question">
          <h3>{currentTestQuestions[currentQuestionIndex]?.question}</h3>
          <div className="options">
            {currentTestQuestions[currentQuestionIndex]?.options.map((option, index) => (
              <button 
                key={index}
                className={`option-btn ${
                  selectedAnswer === index 
                    ? index === currentTestQuestions[currentQuestionIndex].correct 
                      ? 'correct' 
                      : 'wrong'
                    : ''
                } ${
                  showResult && index === currentTestQuestions[currentQuestionIndex].correct 
                    ? 'correct' 
                    : ''
                }`}
                onClick={() => handleAnswerSelect(index)}
                disabled={selectedAnswer !== null}
              >
                {option}
              </button>
            ))}
          </div>
          
          {showResult && (
            <div className="result-feedback">
              {selectedAnswer === currentTestQuestions[currentQuestionIndex].correct 
                ? "✅ Correct!" 
                : "❌ Wrong! The correct answer is highlighted."}
            </div>
          )}
        </div>
      </div>

      <div className="test-stats">
        <div className="stat correct-stat">
          <span className="stat-number">{correctAnswers}</span>
          <span className="stat-label">Correct</span>
        </div>
        <div className="stat wrong-stat">
          <span className="stat-number">{wrongAnswers}</span>
          <span className="stat-label">Wrong</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container">
      {/* Header with Hamburger Menu */}
      <header className="app-header">
        <button className={`hamburger ${menuOpen ? 'active' : ''}`} onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </button>
        <h1>Kannada to English Translator</h1>
      </header>

      {/* Sidebar Menu */}
      <div className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-content">
          <div className="menu-item" onClick={() => switchView('translator')}>
            <span className="menu-icon">🔤</span>
            <span className="menu-text">Translator</span>
          </div>
          <div className="menu-item" onClick={() => switchView('learning')}>
            <span className="menu-icon">📚</span>
            <span className="menu-text">Learning</span>
          </div>
          <div className="menu-item" onClick={() => switchView('test')}>
            <span className="menu-icon">🧠</span>
            <span className="menu-text">Test</span>
          </div>
        </div>
      </div>

      {/* Overlay */}
      <div className={`overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)}></div>

      {/* Main Content */}
      <div className="main-content">
        {currentView === 'translator' && renderTranslator()}
        {currentView === 'learning' && renderLearning()}
        {currentView === 'test' && renderTest()}
      </div>

      <style jsx>{`
        .app-header {
          display: flex;
          align-items: center;
          padding: 20px 24px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          position: relative;
          z-index: 100;
        }

        .hamburger {
          background: none;
          border: none;
          cursor: pointer;
          padding: 12px;
          margin-right: 20px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          position: relative;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .hamburger:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(0,0,0,0.15);
        }

        .hamburger:active {
          transform: scale(0.95);
        }

        .hamburger span {
          width: 24px;
          height: 3px;
          background: white;
          border-radius: 2px;
          transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          margin: 3px 0;
          transform-origin: center;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .hamburger:hover span {
          background: #ffd93d;
          box-shadow: 0 0 8px rgba(255, 211, 61, 0.4);
        }

        .hamburger.active span:nth-child(1) {
          transform: rotate(45deg) translate(6px, 6px);
        }

        .hamburger.active span:nth-child(2) {
          opacity: 0;
          transform: scale(0);
        }

        .hamburger.active span:nth-child(3) {
          transform: rotate(-45deg) translate(6px, -6px);
        }

        .sidebar {
          position: fixed;
          left: -320px;
          top: 0;
          width: 320px;
          height: 100vh;
          background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
          box-shadow: 4px 0 20px rgba(0,0,0,0.15);
          transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          z-index: 1000;
          border-right: 1px solid rgba(102, 126, 234, 0.1);
        }

        .sidebar.open {
          left: 0;
        }

        .sidebar-content {
          padding: 32px 0;
          margin-top: 88px;
        }

        .menu-item {
          display: flex;
          align-items: center;
          padding: 18px 28px;
          cursor: pointer;
          transition: all 0.3s ease;
          border-left: 4px solid transparent;
          margin: 4px 0;
          position: relative;
        }

        .menu-item:hover {
          background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(102, 126, 234, 0.05) 100%);
          border-left-color: #667eea;
          transform: translateX(8px);
        }

        .menu-item:active {
          transform: translateX(4px);
        }

        .menu-icon {
          font-size: 22px;
          margin-right: 16px;
          width: 32px;
          text-align: center;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.1));
        }

        .menu-text {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          letter-spacing: 0.5px;
        }

        .overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.6);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
          z-index: 999;
          backdrop-filter: blur(2px);
        }

        .overlay.active {
          opacity: 1;
          visibility: visible;
        }

        .main-content {
          padding: 32px 24px;
          min-height: calc(100vh - 88px);
          background: #fafbfc;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .section-header h2 {
          color: #333;
          margin: 0;
        }

        .test-controls {
          display: flex;
          gap: 1rem;
        }

        .reshuffle-btn, .reset-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 25px;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .reshuffle-btn:hover, .reset-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        }

        .reset-btn {
          background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
          box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
        }

        .reset-btn:hover {
          box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
        }

        .test-progress {
          text-align: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1rem;
          border-radius: 25px;
          margin-bottom: 2rem;
          font-weight: 600;
          font-size: 1.1rem;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .learning-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .word-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 2rem;
          border-radius: 15px;
          text-align: center;
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
          transition: 0.3s;
        }

        .word-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
        }

        .kannada-word {
          font-size: 2rem;
          font-weight: bold;
          margin-bottom: 1rem;
          font-family: 'Noto Sans Kannada', Arial, sans-serif;
        }

        .english-word {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .pronunciation {
          font-size: 1rem;
          opacity: 0.8;
          font-style: italic;
        }

        .test-section {
          max-width: 700px;
          margin: 0 auto;
        }

        .test-card {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          padding: 2.5rem;
          border-radius: 20px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          margin-bottom: 2rem;
          border: 1px solid rgba(102, 126, 234, 0.1);
        }

        .question h3 {
          font-size: 1.6rem;
          margin-bottom: 2rem;
          text-align: center;
          color: #333;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .option-btn {
          padding: 1.2rem;
          border: 3px solid transparent;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 15px;
          cursor: pointer;
          font-size: 1rem;
          transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          font-weight: 600;
          position: relative;
          overflow: hidden;
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
        }

        .option-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          transition: left 0.6s;
        }

        .option-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
          background: linear-gradient(135deg, #7c8efd 0%, #8a5fc7 100%);
        }

        .option-btn:hover:not(:disabled)::before {
          left: 100%;
        }

        .option-btn:active:not(:disabled) {
          transform: translateY(-1px);
          transition: transform 0.1s;
        }

        .option-btn:disabled {
          cursor: not-allowed;
        }

        .option-btn.correct {
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
          color: white;
          border-color: #28a745;
          box-shadow: 0 8px 25px rgba(40, 167, 69, 0.5);
          animation: correctPulse 0.6s ease-out;
        }

        .option-btn.wrong {
          background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%);
          color: white;
          border-color: #dc3545;
          box-shadow: 0 8px 25px rgba(220, 53, 69, 0.5);
          animation: wrongShake 0.5s ease-out;
        }

        @keyframes correctPulse {
          0% {
            transform: scale(1);
            box-shadow: 0 8px 25px rgba(40, 167, 69, 0.5);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 12px 35px rgba(40, 167, 69, 0.7);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 8px 25px rgba(40, 167, 69, 0.5);
          }
        }

        @keyframes wrongShake {
          0%, 100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }

        .result-feedback {
          text-align: center;
          font-size: 1.3rem;
          font-weight: 700;
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: 15px;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border: 2px solid rgba(102, 126, 234, 0.2);
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
          animation: fadeInUp 0.5s ease-out;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .test-stats {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-top: 2rem;
        }

        .stat {
          text-align: center;
          padding: 1.5rem;
          background: white;
          border-radius: 15px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
          min-width: 120px;
        }

        .stat-number {
          display: block;
          font-size: 3rem;
          font-weight: bold;
          margin-bottom: 0.5rem;
        }

        .correct-stat .stat-number {
          color: #28a745;
        }

        .wrong-stat .stat-number {
          color: #dc3545;
        }

        .stat-label {
          font-size: 1.2rem;
          color: #666;
          font-weight: 600;
        }

        .translator-section textarea {
          width: 100%;
          min-height: 150px;
          padding: 1rem;
          border: 2px solid #e9ecef;
          border-radius: 10px;
          font-size: 1rem;
          margin-bottom: 1rem;
          font-family: 'Noto Sans Kannada', Arial, sans-serif;
        }

        .translator-section button {
          background: linear-gradient(135deg, #28a745, #20c997);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 25px;
          font-size: 1rem;
          cursor: pointer;
          margin-bottom: 2rem;
        }

        .translator-section button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .output {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 10px;
          min-height: 100px;
          border: 2px solid #e9ecef;
        }

        @media (max-width: 768px) {
          .app-header {
            padding: 16px 20px;
          }
          
          .hamburger {
            width: 44px;
            height: 44px;
            margin-right: 16px;
          }
          
          .hamburger span {
            width: 20px;
            height: 2.5px;
            margin: 2.5px 0;
          }
          
          .sidebar {
            width: 280px;
            left: -280px;
          }
          
          .sidebar-content {
            margin-top: 72px;
            padding: 24px 0;
          }
          
          .menu-item {
            padding: 16px 24px;
          }
          
          .menu-icon {
            font-size: 20px;
            margin-right: 14px;
            width: 28px;
          }
          
          .menu-text {
            font-size: 15px;
          }
          
          .main-content {
            padding: 24px 16px;
          }
          
          .section-header {
            flex-direction: column;
            align-items: stretch;
            text-align: center;
          }
          
          .test-controls {
            justify-content: center;
          }
          
          .learning-cards {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .options {
            grid-template-columns: 1fr;
          }
          
          .test-stats {
            gap: 24px;
          }
        }

        @media (max-width: 480px) {
          .app-header h1 {
            font-size: 18px;
            font-weight: 600;
          }
          
          .hamburger {
            width: 40px;
            height: 40px;
            margin-right: 12px;
          }
          
          .sidebar {
            width: 260px;
            left: -260px;
          }
          
          .main-content {
            padding: 20px 12px;
          }
          
          .reshuffle-btn, .reset-btn {
            padding: 0.6rem 1.2rem;
            font-size: 0.8rem;
          }
          
          .test-controls {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
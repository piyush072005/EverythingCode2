import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CheckCircle2, 
  Calendar, 
  MapPin, 
  UserPlus, 
  Vote, 
  Bot, 
  MessageSquare,
  Send,
  X,
  ChevronRight,
  Info,
  Clock,
  ShieldCheck
} from 'lucide-react'
import './index.css'

const electionSteps = [
  {
    id: 1,
    title: 'Voter Registration',
    icon: <UserPlus />,
    date: 'Jan 1 - Oct 15',
    status: 'completed',
    description: 'Ensure you are registered to vote at your current address.',
    details: [
      { icon: <Info size={18} />, title: 'Eligibility', desc: 'Must be 18 years old and a citizen.' },
      { icon: <Clock size={18} />, title: 'Deadline', desc: 'Registration closes 15 days before the election.' },
      { icon: <MapPin size={18} />, title: 'Where to register', desc: 'Online, by mail, or in-person at the DMV.' }
    ],
    chatbotPrompt: 'How do I register to vote?'
  },
  {
    id: 2,
    title: 'Research Candidates',
    icon: <Info />,
    date: 'Sep 1 - Nov 4',
    status: 'active',
    description: 'Learn about the candidates and issues on your ballot.',
    details: [
      { icon: <ShieldCheck size={18} />, title: 'Reliable Sources', desc: 'Use official voter guides and non-partisan platforms.' },
      { icon: <Vote size={18} />, title: 'Sample Ballot', desc: 'Review what your specific ballot will look like beforehand.' },
      { icon: <MessageSquare size={18} />, title: 'Town Halls', desc: 'Watch debates to understand candidates stances.' }
    ],
    chatbotPrompt: 'Where can I find non-partisan information on candidates?'
  },
  {
    id: 3,
    title: 'Early Voting / Mail-in',
    icon: <Calendar />,
    date: 'Oct 1 - Nov 4',
    status: 'upcoming',
    description: 'Cast your ballot before Election Day for convenience.',
    details: [
      { icon: <Info size={18} />, title: 'Mail-in Ballots', desc: 'Must be postmarked by Election Day.' },
      { icon: <MapPin size={18} />, title: 'Drop Boxes', desc: 'Secure locations to drop off your mail-in ballot.' },
      { icon: <Clock size={18} />, title: 'Early Voting Centers', desc: 'Locations and hours vary by county.' }
    ],
    chatbotPrompt: 'How do I request a mail-in ballot?'
  },
  {
    id: 4,
    title: 'Election Day',
    icon: <Vote />,
    date: 'Nov 5',
    status: 'upcoming',
    description: 'Go to your assigned polling place to cast your vote in person.',
    details: [
      { icon: <Clock size={18} />, title: 'Poll Hours', desc: 'Typically open from 7:00 AM to 8:00 PM.' },
      { icon: <MapPin size={18} />, title: 'Polling Place', desc: 'You must vote at your specifically assigned location.' },
      { icon: <ShieldCheck size={18} />, title: 'Voter ID', desc: 'Bring valid identification if required by your state.' }
    ],
    chatbotPrompt: 'What happens if I\'m in line when polls close?'
  }
];

// Simple NLP-like logic for the chatbot
const getBotResponse = (input) => {
  const lowerInput = input.toLowerCase();
  
  if (lowerInput.includes('register') || lowerInput.includes('registration')) {
    return "You can register to vote online through your state's election website, by mail, or in person at locations like the DMV. Make sure to check your state's specific deadline, usually 15-30 days before the election.";
  }
  if (lowerInput.includes('mail') || lowerInput.includes('absentee')) {
    return "To vote by mail, you need to request an absentee ballot. Some states send them automatically, but most require you to apply. Once filled out, you can mail it back (postmarked by Election Day) or use an official secure drop box.";
  }
  if (lowerInput.includes('where') || lowerInput.includes('polling place')) {
    return "Your assigned polling place depends on your residential address. You can find your exact location by checking your state or local election office's website, or by looking at your voter registration card.";
  }
  if (lowerInput.includes('id') || lowerInput.includes('identification')) {
    return "Voter ID laws vary by state. Some require a photo ID (like a driver's license), some accept non-photo IDs (like a utility bill), and some don't require any document at the polls. It's crucial to check your specific state's requirements before heading out.";
  }
  if (lowerInput.includes('close') || lowerInput.includes('late')) {
    return "If you are in line at your polling place when the polls officially close, STAY IN LINE. You have the legal right to cast your vote as long as you were in line before the closing time.";
  }
  
  return "That's a great question about the election process. For specific details on that topic, I recommend checking your local election official's website or vote.gov, as rules can vary significantly by state.";
};

function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I'm your Election Assistant. Ask me anything about voting, registration, or timelines.", sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const currentStepData = electionSteps.find(step => step.id === activeStep);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isChatOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { text: inputValue, sender: 'user' }]);
    const currentInput = inputValue;
    setInputValue('');

    // Simulate bot thinking
    setTimeout(() => {
      setMessages(prev => [...prev, { text: getBotResponse(currentInput), sender: 'bot' }]);
    }, 600);
  };

  const askAboutStep = (prompt) => {
    setIsChatOpen(true);
    setMessages(prev => [...prev, { text: prompt, sender: 'user' }]);
    setTimeout(() => {
      setMessages(prev => [...prev, { text: getBotResponse(prompt), sender: 'bot' }]);
    }, 600);
  };

  return (
    <div className="app-container">
      <header>
        <div className="glow-orb"></div>
        <h1>CivicGuide AI</h1>
        <p className="subtitle">Your interactive assistant for navigating the election process, understanding timelines, and making your voice heard.</p>
      </header>

      <main className="main-content">
        {/* Left Column: Interactive Timeline */}
        <div className="timeline-container">
          <div 
            className="timeline-progress" 
            style={{ height: `${((activeStep - 1) / (electionSteps.length - 1)) * 100}%` }}
          ></div>
          
          {electionSteps.map((step, index) => (
            <div 
              key={step.id}
              className={`timeline-item ${activeStep === step.id ? 'active' : ''} ${step.id < activeStep ? 'completed' : ''}`}
              onClick={() => setActiveStep(step.id)}
            >
              <div className="timeline-marker">
                {step.id < activeStep ? <CheckCircle2 size={14} color="#0b0f19" /> : null}
              </div>
              <div className="timeline-content">
                <h3 className="timeline-title">
                  {step.title}
                  {step.status === 'completed' && <span className="badge badge-success">Completed</span>}
                  {step.status === 'active' && <span className="badge badge-info">Current Phase</span>}
                  {step.status === 'upcoming' && <span className="badge badge-warning">{step.date}</span>}
                </h3>
                <p className="timeline-desc">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Dynamic Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="detail-card"
          >
            <div className="detail-header">
              <div className="icon-wrapper">
                {currentStepData.icon}
              </div>
              <div>
                <h2 className="detail-title">{currentStepData.title}</h2>
                <p style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{currentStepData.date}</p>
              </div>
            </div>

            <div className="detail-body">
              <p style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>{currentStepData.description}</p>
              
              <ul className="info-list">
                {currentStepData.details.map((detail, idx) => (
                  <li key={idx} className="info-item">
                    <div className="info-icon">{detail.icon}</div>
                    <div className="info-text">
                      <h4>{detail.title}</h4>
                      <p>{detail.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="action-buttons">
                <button 
                  className="btn btn-primary"
                  onClick={() => askAboutStep(currentStepData.chatbotPrompt)}
                >
                  <Bot size={18} /> Ask Assistant About This
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => setActiveStep(Math.min(electionSteps.length, activeStep + 1))}
                  disabled={activeStep === electionSteps.length}
                >
                  Next Step <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Chat Assistant */}
      <div 
        className="chat-fab" 
        onClick={() => setIsChatOpen(!isChatOpen)}
        style={{ transform: isChatOpen ? 'scale(0)' : 'scale(1)' }}
      >
        <MessageSquare size={24} />
      </div>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="chat-panel"
          >
            <div className="chat-header">
              <Bot size={24} color="var(--accent-primary)" />
              <div style={{ flex: 1 }}>
                <h3>Election Assistant</h3>
                <p>Online & ready to help</p>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="chat-messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.sender}`}>
                  {msg.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="chat-input">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about voting..."
              />
              <button type="submit">
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App

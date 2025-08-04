import React, { useState, useCallback, useRef, useEffect } from 'react';
import { findYemotConfiguration } from './services/geminiService';
import { GroundingChunk, AnalysisResult } from './types';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './components/ChatMessage';
import { RobotIcon } from './components/icons/RobotIcon';
import { AiResponseMessage } from './components/AiResponseMessage';
import { Loader } from './components/Loader';

type Message = {
  id: number;
  type: 'user' | 'ai';
  content: React.ReactNode;
  sources?: GroundingChunk[];
};

const App: React.FC = () => {
  const [request, setRequest] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFindConfig = useCallback(async (userRequest: string) => {
    if (!userRequest.trim() || isLoading) return;

    setIsLoading(true);
    const userMessage: Message = { id: Date.now(), type: 'user', content: userRequest };
    const aiLoadingMessage: Message = {
      id: Date.now() + 1,
      type: 'ai',
      content: <Loader />
    };

    setMessages(prev => [...prev, userMessage, aiLoadingMessage]);
    setRequest('');

    try {
      const result: AnalysisResult = await findYemotConfiguration(userRequest);
      const aiResponseMessage: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: <AiResponseMessage analysisResult={result.text} sources={result.sources} />,
        sources: result.sources
      };
      setMessages(prev => [...prev.slice(0, -1), aiResponseMessage]);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || 'אירעה שגיאה בלתי צפויה. נסה שוב מאוחר יותר.';
      const aiErrorMessage: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: <div className="text-red-400">{errorMessage}</div>,
      };
      setMessages(prev => [...prev.slice(0, -1), aiErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);
  
  const startNewChat = (prompt: string) => {
    setRequest(prompt);
    handleFindConfig(prompt);
  };

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
             <div className="flex items-center justify-center gap-4 mb-4">
                <RobotIcon className="w-12 h-12 text-sky-400" />
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-500">
                  עוזר הגדרות AI
                </h1>
              </div>
              <p className="max-w-md">לימות המשיח</p>
              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full px-4">
                <button onClick={() => startNewChat('איך מגדירים שלוחת תפריט?')} className="p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors text-left">
                  <p className="font-semibold text-gray-200">איך מגדירים שלוחת תפריט?</p>
                  <p className="text-sm text-gray-400">קבלת הנחיות ליצירת תפריט בסיסי</p>
                </button>
                 <button onClick={() => startNewChat('הגדרות להשמעת קבצים')} className="p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors text-left">
                  <p className="font-semibold text-gray-200">הגדרות להשמעת קבצים</p>
                  <p className="text-sm text-gray-400">בקש מדריך לשלוחת השמעה</p>
                </button>
              </div>
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} type={msg.type} content={msg.content} />)
        )}
        <div ref={chatEndRef} />
      </div>

      <ChatInput
        request={request}
        setRequest={setRequest}
        onSend={handleFindConfig}
        isLoading={isLoading}
      />
       <footer className="text-center py-2 px-4 text-xs text-gray-500 bg-gray-900/50">
          <strong>הבהרה:</strong> זהו כלי עזר בלתי רשמי. הוא אינו מתחבר לחשבונך, אינו מבקש סיסמאות, וכל המידע מסופק מפורום התמיכה הציבורי של ימות המשיח.
        </footer>
    </div>
  );
};

export default App;
import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";
import AuthScreen from "./components/AuthScreen";
import { authRequest, getChats, getChatMessages, sendChatMessage } from "./services/chatService";
import "./App.css";

const TOKEN_KEY = "orbit_token";
const USER_KEY = "orbit_user";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; }
  });
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [chatId, setChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const abortControllerRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const refreshChats = useCallback(async (activeToken = token) => {
    if (!activeToken) return;
    setLoadingHistory(true);
    try { setChats(await getChats(activeToken)); }
    catch (err) { setError(err.message); }
    finally { setLoadingHistory(false); }
  }, [token]);

  useEffect(() => { if (token) Promise.resolve().then(() => refreshChats(token)); }, [token, refreshChats]);

  const handleAuthenticate = async (mode, credentials) => {
    const data = await authRequest(mode, credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    setToken(data.token);
    setChats([]);
    setMessages([]);
    setChatId(null);
  };

  const handleLogout = () => {
    abortControllerRef.current?.abort();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null); setUser(null); setChats([]); setMessages([]); setChatId(null); setInput(""); setError("");
  };

  const handleSelectChat = async (selectedId) => {
    if (isLoading) return;
    setError("");
    try {
      const data = await getChatMessages(selectedId, token);
      setChatId(selectedId);
      setMessages(data.messages.map((message) => ({ ...message, id: message._id, isStreaming: false })));
      setInput("");
    } catch (err) { setError(err.message); }
  };

  const handleNewChat = () => {
    if (isLoading) return;
    // This only resets the active view. The saved MongoDB conversation remains in history.
    setMessages([]);
    setChatId(null);
    setInput("");
    setError("");
  };

  const handleSend = async () => {
    const message = input.trim();
    if (!message || isLoading || !token) return;
    setInput(""); setError(""); setIsLoading(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const userMessage = { id: `${Date.now()}-user`, role: "user", content: message };
    const assistantId = `${Date.now()}-assistant`;
    setMessages((previous) => [...previous, userMessage, { id: assistantId, role: "assistant", content: "", isStreaming: true }]);
    try {
      await sendChatMessage(message, chatId, token,
        (chunk) => setMessages((previous) => previous.map((item) => item.id === assistantId ? { ...item, content: item.content + chunk } : item)),
        (newId) => setChatId(newId), controller.signal);
      setMessages((previous) => previous.map((item) => item.id === assistantId ? { ...item, isStreaming: false } : item));
      await refreshChats(token);
    } catch (err) {
      if (err.name === "AbortError") {
        setMessages((previous) => previous.map((item) => item.id === assistantId ? { ...item, isStreaming: false } : item));
      } else {
        setError(err.message || "Something went wrong.");
        setMessages((previous) => previous.filter((item) => item.id !== assistantId));
      }
      await refreshChats(token);
    } finally { setIsLoading(false); abortControllerRef.current = null; }
  };

  const handleStop = () => abortControllerRef.current?.abort();

  if (!token) return <AuthScreen onAuthenticate={handleAuthenticate} />;

  return (
    <div className="app-layout">
      <Sidebar chats={chats} activeChatId={chatId} onNewChat={handleNewChat} onSelectChat={handleSelectChat} user={user} onLogout={handleLogout} loadingHistory={loadingHistory}/>
      <main className="main-content">
        <header className="top-header"><span>{chatId ? chats.find((chat) => chat._id === chatId)?.title || "Conversation" : "AI Assistant"}</span><span className="model-label">Gemini</span></header>
        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome-screen"><div className="welcome-icon">✦</div><h1>What can I help you with?</h1><p>Ask a question and let's explore ideas together.</p></div>
          ) : (
            <div className="messages-container">{messages.map((message) => <ChatMessage key={message.id} message={message}/>)}<div ref={messagesEndRef}/></div>
          )}
          {error && <p className="error-message">{error}</p>}
        </section>
        <ChatInput value={input} onChange={setInput} onSend={handleSend} isLoading={isLoading}/>
        {isLoading && <div className="stop-generating-container"><button type="button" className="stop-generating-button" onClick={handleStop}>Stop generating</button></div>}
      </main>
    </div>
  );
}
export default App;

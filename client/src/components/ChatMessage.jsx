function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`message-row ${isUser ? "user-row" : "assistant-row"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "ai-avatar"}`}>
        {isUser ? "Y" : "AI"}
      </div>

      <div className="message-content">
        <div className="message-name">
          {isUser ? "You" : "Assistant"}
        </div>

        <div className="message-text">
          {message.content}
          {message.isStreaming && (
            <span className="streaming-cursor" />
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;
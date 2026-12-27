function ChatInput({ value, onChange, onSend, isLoading }) {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className="chat-input-wrapper">
      <div className="chat-input-box">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          rows={1}
          disabled={isLoading}
        />

        <button
          className="send-button"
          onClick={onSend}
          disabled={isLoading || !value.trim()}
          aria-label="Send message"
        >
          ↑
        </button>
      </div>

      <p className="input-disclaimer">
        AI can make mistakes. Check important information.
      </p>
    </div>
  );
}

export default ChatInput;
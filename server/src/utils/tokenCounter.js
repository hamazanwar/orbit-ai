
/**
 * Rough token estimator.
 * This is not an exact Gemini tokenizer.
 */
export const estimateTokens = (text) => {
  if (!text) return 0;

  return Math.ceil(text.length / 4);
};

// Estimate total tokens across messages
export const estimateMessagesTokens = (messages) => {
  return messages.reduce((total, message) => {
    return total + estimateTokens(message.content) + 4;
  }, 0);
};

// Preserve complete user-assistant exchanges
export const trimMessagesByTokenLimit = (
  messages,
  maxTokens = 4000
) => {
  const turns = [];
  let currentTurn = null;

  for (const message of messages) {
    if (message.role === "user") {
      if (currentTurn) {
        turns.push(currentTurn);
      }

      currentTurn = [message];
    } else if (message.role === "assistant" && currentTurn) {
      currentTurn.push(message);
      turns.push(currentTurn);
      currentTurn = null;
    }
  }

  // Preserve a latest unanswered user message
  if (currentTurn) {
    turns.push(currentTurn);
  }

  const selectedTurns = [];
  let totalTokens = 0;

  for (let i = turns.length - 1; i >= 0; i--) {
    const turnTokens = estimateMessagesTokens(turns[i]);

    if (
      totalTokens + turnTokens > maxTokens &&
      selectedTurns.length > 0
    ) {
      break;
    }

    selectedTurns.unshift(turns[i]);
    totalTokens += turnTokens;
  }

  return selectedTurns.flat();
};

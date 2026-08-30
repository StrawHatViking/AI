/**
 * Loop Detector & Circuit Breaker Utility
 * Tracks tool execution signatures and halts repetitive or oscillating loops.
 */

const actionHistory: string[] = [];

export interface CircuitBreakerResult {
  tripped: boolean;
  reason?: string;
}

export function checkCircuitBreaker(
  toolName: string,
  input: any,
  maxRepeats = 3,
): CircuitBreakerResult {
  const signature = `${toolName}:${JSON.stringify(input)}`;
  actionHistory.push(signature);

  // 1. Direct Repeat Check (Identical action N times)
  const repeatCount = actionHistory.filter((sig) => sig === signature).length;
  if (repeatCount >= maxRepeats) {
    return {
      tripped: true,
      reason: `Direct loop detected: ${toolName} was invoked ${repeatCount} times with identical arguments.`,
    };
  }

  // 2. Cycle Detection (Ping-ponging between 2 alternating actions: A -> B -> A -> B)
  const len = actionHistory.length;
  if (len >= 4) {
    const isPingPong =
      actionHistory[len - 1] === actionHistory[len - 3] &&
      actionHistory[len - 2] === actionHistory[len - 4];

    if (isPingPong) {
      return {
        tripped: true,
        reason: `Oscillating cycle (ping-pong) detected between recent tool calls.`,
      };
    }
  }

  return { tripped: false };
}

export function resetCircuitBreaker(): void {
  actionHistory.length = 0;
}

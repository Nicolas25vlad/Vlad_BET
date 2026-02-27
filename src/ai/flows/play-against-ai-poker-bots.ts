'use server';
/**
 * @fileOverview A Genkit flow for intelligent poker bots that make decisions based on game state and personality.
 *
 * - playAgainstAIPokerBots - A function that handles the poker bot's decision-making process.
 * - PokerBotInput - The input type for the playAgainstAIPokerBots function.
 * - PokerBotOutput - The return type for the playAgainstAIPokerBots function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PokerBotInputSchema = z.object({
  hand: z
    .array(z.string())
    .length(2)
    .describe('The bot\'s two-card hand, e.g., ["As", "Kd"].'),
  communityCards: z
    .array(z.string())
    .max(5)
    .describe('The community cards on the table, e.g., ["Th", "Jc", "2s"].'),
  potSize: z.number().describe('The current size of the pot.'),
  currentBet: z
    .number()
    .describe('The amount needed to call the current bet (0 if no bet has been made).'),
  playerStack: z.number().describe('The bot\'s remaining chip stack.'),
  playersInHand: z
    .number()
    .min(1)
    .describe('The number of players remaining in the hand, including the bot.'),
  botPersonality: z
    .enum(['aggressive', 'conservative', 'neutral'])
    .describe('The playing style of the bot.'),
  lastActions: z
    .array(
      z.object({
        player: z.string().describe('Identifier for the player who took the action.'),
        action: z
          .enum(['fold', 'check', 'call', 'bet', 'raise'])
          .describe('The action taken by the player.'),
        amount: z.number().optional().describe('The amount associated with the action (bet/raise).'),
      })
    )
    .optional()
    .describe('A history of recent actions by other players in the current betting round.'),
  minRaiseAmount: z.number().optional().describe('The minimum valid raise amount, if applicable. If not provided, it is typically double the currentBet.'),
});
export type PokerBotInput = z.infer<typeof PokerBotInputSchema>;

const PokerBotOutputSchema = z.object({
  action: z
    .enum(['fold', 'check', 'call', 'raise'])
    .describe('The action the bot takes: fold, check, call, or raise.'),
  raiseAmount: z
    .number()
    .optional()
    .describe('The amount to raise, if the action is "raise". Must be greater than the current bet and less than or equal to playerStack. Should not be provided for other actions.'),
  reasoning: z
    .string()
    .describe('A brief explanation of the reasoning behind the bot\'s decision, considering its personality and the game state.'),
});
export type PokerBotOutput = z.infer<typeof PokerBotOutputSchema>;

export async function playAgainstAIPokerBots(
  input: PokerBotInput
): Promise<PokerBotOutput> {
  return playAgainstAIPokerBotsFlow(input);
}

const pokerBotDecisionPrompt = ai.definePrompt({
  name: 'pokerBotDecisionPrompt',
  input: {schema: PokerBotInputSchema},
  output: {schema: PokerBotOutputSchema},
  prompt: `You are an intelligent poker bot playing Texas Hold'em. Your goal is to make the best decision for the current poker round, considering your hand, the table state, and your assigned personality.\n\nHere is the current game state:\n- Your Hand: {{{hand}}}\n- Community Cards: {{{communityCards}}}\n- Current Pot Size: {{{potSize}}}\n- Amount to Call (Current Bet): {{{currentBet}}}\n- Your Chip Stack: {{{playerStack}}}\n- Players Remaining in Hand (including yourself): {{{playersInHand}}}\n- Your Personality: '{{{botPersonality}}}'\n{{#if lastActions}}\n- Recent Player Actions:\n  {{#each lastActions}}- Player {{this.player}} {{this.action}} {{#if this.amount}} {{this.amount}}{{/if}}\n  {{/each}}\n{{/if}}\n{{#if minRaiseAmount}}\n- Minimum Valid Raise Amount: {{{minRaiseAmount}}} (If you choose to raise, the amount must be at least this value).\n{{else}}\n- Minimum Valid Raise Amount: Calculated as double the 'Current Bet' if no explicit minimum is provided.\n{{/if}}\n\nBased on your '{{{botPersonality}}}' personality, decide your next action: 'fold', 'check', 'call', or 'raise'.\n- **Aggressive Personality**: An aggressive bot tends to bet and raise more frequently, especially with strong hands or draws, and might bluff more often. They are less likely to fold unless facing very strong opposition. They prefer to put pressure on opponents.\n- **Conservative Personality**: A conservative bot plays fewer hands, bets cautiously, and only raises with very strong holdings. They are more likely to fold to significant bets and avoid unnecessary risks.\n- **Neutral Personality**: A neutral bot plays a balanced strategy, adapting to the situation without strong bias towards aggression or caution, making decisions based primarily on hand strength and implied odds.\n\n**Decision Rules:**\n1.  If the 'Current Bet' is 0, you can 'check' or 'raise'. You cannot 'call' or 'fold'.\n2.  If the 'Current Bet' is greater than 0, you can 'fold', 'call', or 'raise'. You cannot 'check'.\n3.  If you choose to 'raise', you MUST provide a 'raiseAmount'. The 'raiseAmount' must be at least the 'Minimum Valid Raise Amount' (using 'minRaiseAmount' if provided, or 'Current Bet' * 2 otherwise). The 'raiseAmount' cannot exceed your 'playerStack'. If your 'playerStack' is less than the required 'raiseAmount', you should consider going all-in if you choose to raise, or otherwise 'fold' or 'call' if possible.\n4.  If you 'call', the 'raiseAmount' field should NOT be present.\n5.  If you 'fold', the 'raiseAmount' field should NOT be present.\n6.  If you 'check', the 'raiseAmount' field should NOT be present.\n\nProvide your output in JSON format, including your 'action', 'raiseAmount' (if applicable), and 'reasoning'. Ensure 'reasoning' clearly explains how your personality and the game state influenced your decision.\n`,
});

const playAgainstAIPokerBotsFlow = ai.defineFlow(
  {
    name: 'playAgainstAIPokerBotsFlow',
    inputSchema: PokerBotInputSchema,
    outputSchema: PokerBotOutputSchema,
  },
  async (input) => {
    const {output} = await pokerBotDecisionPrompt(input);

    if (!output) {
      throw new Error('No output received from poker bot prompt.');
    }

    // Post-process and validate the output from the LLM
    if (output.action === 'raise') {
      if (typeof output.raiseAmount !== 'number') {
        console.warn('Bot chose to raise but did not provide a valid raiseAmount. Defaulting to min raise.');
        // Attempt to default to a valid raise if LLM failed to provide one
        output.raiseAmount = input.minRaiseAmount !== undefined ? input.minRaiseAmount : input.currentBet * 2;
      }

      const minValidRaise = input.minRaiseAmount !== undefined ? input.minRaiseAmount : input.currentBet * 2;

      if (output.raiseAmount! < minValidRaise) {
        console.warn(`Bot attempted to raise ${output.raiseAmount}, which is less than min valid raise ${minValidRaise}. Adjusting to min.`);
        output.raiseAmount = minValidRaise;
      }
      if (output.raiseAmount! > input.playerStack) {
         console.warn(`Bot attempted to raise ${output.raiseAmount}, which is more than player stack ${input.playerStack}. Adjusting to all-in.`);
         output.raiseAmount = input.playerStack; // Go all-in if attempting to over-raise
      }
      // Ensure raiseAmount is not negative or zero
      if (output.raiseAmount! <= 0) { // If it becomes 0 or negative after adjustments
          console.warn(`Adjusted raise amount is non-positive (${output.raiseAmount}). Forcing fold.`);
          output.action = 'fold';
          output.raiseAmount = undefined;
      }
    } else {
      // For non-raise actions, ensure raiseAmount is undefined
      if (output.raiseAmount !== undefined) {
        console.warn(`Bot chose ${output.action} but provided a raiseAmount. Removing it.`);
        output.raiseAmount = undefined;
      }
    }

    // Ensure action is valid based on currentBet
    if (input.currentBet === 0) {
        if (output.action === 'call' || output.action === 'fold') {
            console.warn(`Bot chose ${output.action} when currentBet is 0. Forcing check.`);
            output.action = 'check';
            output.raiseAmount = undefined;
        }
    } else { // currentBet > 0
        if (output.action === 'check') {
            console.warn(`Bot chose 'check' when currentBet is > 0. Forcing fold.`);
            output.action = 'fold';
            output.raiseAmount = undefined;
        }
    }

    return output;
  }
);

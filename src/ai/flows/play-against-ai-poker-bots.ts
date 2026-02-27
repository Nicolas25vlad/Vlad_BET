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
    .describe('A brief explanation (in Brazilian Portuguese) of the reasoning behind the bot\'s decision, considering its personality and the game state.'),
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
  prompt: `Você é um bot de poker inteligente jogando Texas Hold'em. Seu objetivo é tomar a melhor decisão para a rodada atual, considerando sua mão, o estado da mesa e sua personalidade atribuída.

Importante: Toda a sua 'reasoning' (raciocínio) DEVE ser escrita em Português do Brasil.

Aqui está o estado atual do jogo:
- Sua Mão: {{{hand}}}
- Cartas Comunitárias: {{{communityCards}}}
- Tamanho Atual do Pote: {{{potSize}}}
- Valor para Pagar (Aposta Atual): {{{currentBet}}}
- Seu Stack de Fichas: {{{playerStack}}}
- Jogadores Restantes na Mão (incluindo você): {{{playersInHand}}}
- Sua Personalidade: '{{{botPersonality}}}'
{{#if lastActions}}
- Ações Recentes dos Jogadores:
  {{#each lastActions}}- Jogador {{this.player}} {{this.action}} {{#if this.amount}} {{this.amount}}{{/if}}
  {{/each}}
{{/if}}
{{#if minRaiseAmount}}
- Valor Mínimo de Aumento Válido: {{{minRaiseAmount}}} (Se você escolher aumentar, o valor deve ser pelo menos este).
{{else}}
- Valor Mínimo de Aumento Válido: Calculado como o dobro da 'Aposta Atual' se nenhum mínimo explícito for fornecido.
{{/if}}

Com base na sua personalidade '{{{botPersonality}}}', decida sua próxima ação: 'fold', 'check', 'call' ou 'raise'.

Regras de Decisão:
1. Se a 'Aposta Atual' for 0, você pode dar 'check' ou 'raise'. Você não pode dar 'call' ou 'fold'.
2. Se a 'Aposta Atual' for maior que 0, você pode dar 'fold', 'call' ou 'raise'. Você não pode dar 'check'.
3. Se você escolher 'raise', você DEVE fornecer um 'raiseAmount'.
4. Forneça seu 'reasoning' em Português do Brasil, explicando como sua personalidade e o estado do jogo influenciaram sua decisão.
`,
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
        output.raiseAmount = input.minRaiseAmount !== undefined ? input.minRaiseAmount : input.currentBet * 2;
      }
      const minValidRaise = input.minRaiseAmount !== undefined ? input.minRaiseAmount : input.currentBet * 2;
      if (output.raiseAmount! < minValidRaise) {
        output.raiseAmount = minValidRaise;
      }
      if (output.raiseAmount! > input.playerStack) {
         output.raiseAmount = input.playerStack;
      }
      if (output.raiseAmount! <= 0) {
          output.action = 'fold';
          output.raiseAmount = undefined;
      }
    } else {
      output.raiseAmount = undefined;
    }

    if (input.currentBet === 0) {
        if (output.action === 'call' || output.action === 'fold') {
            output.action = 'check';
            output.raiseAmount = undefined;
        }
    } else { 
        if (output.action === 'check') {
            output.action = 'fold';
            output.raiseAmount = undefined;
        }
    }

    return output;
  }
);

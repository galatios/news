'use server';

/**
 * @fileOverview Summarizes news articles for a given ticker symbol using AI.
 *
 * - summarizeNewsArticles - A function that summarizes news articles based on their titles.
 * - SummarizeNewsArticlesInput - The input type for the summarizeNewsArticles function.
 * - SummarizeNewsArticlesOutput - The return type for the summarizeNewsArticles function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeNewsArticlesInputSchema = z.object({
  tickerSymbol: z.string().describe('The stock ticker symbol to summarize news for.'),
  articleTitles: z.array(z.string()).describe('An array of news article titles.'),
});
export type SummarizeNewsArticlesInput = z.infer<typeof SummarizeNewsArticlesInputSchema>;

const SummarizeNewsArticlesOutputSchema = z.object({
  summary: z.string().describe('A summary of the key themes and developments from the news article titles.'),
});
export type SummarizeNewsArticlesOutput = z.infer<typeof SummarizeNewsArticlesOutputSchema>;

export async function summarizeNewsArticles(input: SummarizeNewsArticlesInput): Promise<SummarizeNewsArticlesOutput> {
  return summarizeNewsArticlesFlow(input);
}

const summarizeNewsArticlesPrompt = ai.definePrompt({
  name: 'summarizeNewsArticlesPrompt',
  input: {schema: SummarizeNewsArticlesInputSchema},
  output: {schema: SummarizeNewsArticlesOutputSchema},
  prompt: `You are an AI assistant that summarizes news article titles for a given stock ticker symbol.
  Your goal is to identify key themes and developments based on the titles provided. Provide a concise summary that captures the main points.

  Ticker Symbol: {{{tickerSymbol}}}
  Article Titles:
  {{#each articleTitles}}
  - {{{this}}}
  {{/each}}

  Summary:`,
});

const summarizeNewsArticlesFlow = ai.defineFlow(
  {
    name: 'summarizeNewsArticlesFlow',
    inputSchema: SummarizeNewsArticlesInputSchema,
    outputSchema: SummarizeNewsArticlesOutputSchema,
  },
  async input => {
    const {output} = await summarizeNewsArticlesPrompt(input);
    return output!;
  }
);

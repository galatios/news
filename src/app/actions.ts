'use server';

import { summarizeNewsArticles } from '@/ai/flows/summarize-news-articles';
import type { ActionState } from '@/lib/types';
import { z } from 'zod';
import Parser from 'rss-parser';

const parser = new Parser();

async function fetchNewsForTicker(ticker: string) {
  try {
    const feed = await parser.parseURL(`https://feeds.finance.yahoo.com/rss/2.0/headline?s=${ticker}&region=US&lang=en-US`);
    if (!feed.items || feed.items.length === 0) {
      return [];
    }
    return feed.items.slice(0, 10).map((item) => ({
      title: item.title ?? 'No title',
      link: item.link ?? '#',
      publisher: item.creator ?? 'Yahoo Finance',
      thumbnailUrl: 'https://placehold.co/400x225.png', // RSS feeds don't typically have thumbnails
    }));
  } catch (error) {
    console.error(`Failed to fetch RSS feed for ${ticker}:`, error);
    // Return an empty array or handle the error as appropriate
    return [];
  }
}

const tickerSchema = z.object({
  ticker: z.string().min(1, 'Ticker symbol is required.').max(10, 'Ticker must be 10 characters or less.').regex(/^[a-zA-Z.-^]+$/, 'Ticker must only contain valid characters.'),
});

export async function getNewsSummaryAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const ticker = formData.get('ticker') as string;

  const validation = tickerSchema.safeParse({ ticker });

  if (!validation.success) {
    return {
      error: validation.error.errors[0].message,
      input: ticker
    };
  }

  const validatedTicker = validation.data.ticker.toUpperCase();

  try {
    const articles = await fetchNewsForTicker(validatedTicker);
    
    const articleTitles = articles.map((article) => article.title);

    const { summary, sentiment, sentimentJustification } = await summarizeNewsArticles({
      tickerSymbol: validatedTicker,
      articleTitles: articleTitles.length > 0 ? articleTitles : undefined,
    });
    
    const timestamp = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });

    return {
      summary,
      sentiment,
      sentimentJustification,
      timestamp,
      input: validatedTicker,
    };
  } catch (e) {
    console.error(e);
    if (e instanceof Error && e.message.includes('404')) {
         return { error: `Could not find a news feed for the ticker symbol '${validatedTicker}'. Please check the symbol and try again.`, input: validatedTicker };
    }
    return { error: `An unexpected error occurred while fetching news for ${validatedTicker}.`, input: validatedTicker };
  }
}

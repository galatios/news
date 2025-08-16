'use server';

import { summarizeNewsArticles } from '@/ai/flows/summarize-news-articles';
import type { ActionState, Article } from '@/lib/types';
import { z } from 'zod';
import Parser from 'rss-parser';

const parser = new Parser();

async function fetchNewsForTicker(ticker: string): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(`https://finviz.com/rss_news_for_trader.ashx?t=${ticker}`);
    if (!feed.items || feed.items.length === 0) {
      return [];
    }
    return feed.items.slice(0, 10).map((item) => ({
      title: item.title ?? 'No title',
      link: item.link ?? '#',
      publisher: new URL(item.link!).hostname.replace('www.', ''),
      thumbnailUrl: 'https://placehold.co/400x225.png', // RSS feeds don't typically have thumbnails
    }));
  } catch (error) {
    console.error(`Failed to fetch RSS feed for ${ticker}:`, error);
    // Return an empty array or handle the error as appropriate
    return [];
  }
}

const tickerSchema = z.object({
  ticker: z.string().min(1, 'Ticker symbol is required.').max(5, 'Ticker must be 5 characters or less.').regex(/^[a-zA-Z]+$/, 'Ticker must only contain letters.'),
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

    if (!articles || articles.length === 0) {
      return { error: `No news articles found for ${validatedTicker}.`, input: validatedTicker };
    }
    
    const articleTitles = articles.map((article) => article.title);

    const { summary } = await summarizeNewsArticles({
      tickerSymbol: validatedTicker,
      articleTitles,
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
      articles,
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

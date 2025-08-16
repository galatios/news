'use server';

import { summarizeNewsArticles } from '@/ai/flows/summarize-news-articles';
import type { ActionState, Article } from '@/lib/types';
import { z } from 'zod';

// Mock data, since we can't use the Python yfinance library directly in a Node.js environment.
const mockNewsData: Record<string, Article[]> = {
  'AAPL': [
    { title: 'Apple Unveils New MacBook Pro with M4 Chip', publisher: 'TechCrunch', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Analysts Raise Apple Price Target on Strong iPhone Sales', publisher: 'Reuters', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Apple\'s Services Revenue Hits Record High in Q3', publisher: 'Bloomberg', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'The Vision Pro: A Deep Dive into Apple\'s Mixed Reality Headset', publisher: 'The Verge', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Apple Expands its AI Capabilities with New Siri Features', publisher: 'CNBC', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Supply Chain Concerns for Upcoming iPhone 16', publisher: 'Nikkei Asia', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Apple Stock Dips Amid Broader Market Sell-off', publisher: 'MarketWatch', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'European Union Investigates Apple\'s App Store Policies', publisher: 'Financial Times', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'How Apple is Pushing into the Health Tech Sector', publisher: 'Wall Street Journal', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Tim Cook Discusses Future of AI at Annual Shareholder Meeting', publisher: 'Associated Press', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
  ],
  'GOOGL': [
    { title: 'Google Announces Major Advancements in Gemini AI Model', publisher: 'Wired', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Alphabet Beats Earnings Expectations with Strong Ad Revenue', publisher: 'The Motley Fool', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Waymo Expands Robotaxi Service to New Cities', publisher: 'TechCrunch', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Google Cloud Platform Gains Market Share on Competitors', publisher: 'Reuters', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Antitrust Lawsuit Against Google Search Heats Up', publisher: 'New York Times', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Google I/O 2024: All the biggest announcements', publisher: 'Engadget', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Pixel 9 Leaks Reveal New Design and Camera Features', publisher: '9to5Google', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Is GOOGL a Buy? Analysts Weigh In', publisher: 'Zacks Investment Research', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Google to Invest $2 Billion in Renewable Energy Projects', publisher: 'Bloomberg Green', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Sundar Pichai Outlines Google\'s Strategy for the AI Era', publisher: 'Forbes', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
  ],
  'DEFAULT': [
    { title: 'Market Experiences Volatility Amid Economic Uncertainty', publisher: 'Reuters', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Federal Reserve Signals Potential Rate Hikes', publisher: 'Wall Street Journal', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Tech Stocks Lead a Cautious Rebound', publisher: 'Bloomberg', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Company Reports Strong Quarterly Earnings, Beating Estimates', publisher: 'Associated Press', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Innovation in AI Continues to Drive Sector Growth', publisher: 'TechCrunch', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'New Regulations Could Impact Corporate Profits', publisher: 'Financial Times', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Consumer Spending Shows Resilience Despite Inflation', publisher: 'CNBC', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Global Supply Chains Continue to Stabilize', publisher: 'MarketWatch', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Investor Sentiment Shifts Towards Value Stocks', publisher: 'Barron\'s', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
    { title: 'Breakthrough in Renewable Energy Tech Announced', publisher: 'The Verge', link: '#', thumbnailUrl: 'https://placehold.co/400x225.png' },
  ]
};

async function fetchNewsForTicker(ticker: string): Promise<Article[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return mockNewsData[ticker.toUpperCase()] || mockNewsData['DEFAULT'];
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
    return { error: `An unexpected error occurred while fetching news for ${validatedTicker}.`, input: validatedTicker };
  }
}

import TickerNewsBrief from '@/components/ticker-news-brief';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-8 mt-4">
        <h1 className="text-4xl font-headline font-bold text-center text-primary w-full tracking-tight">
          TickerNewsBrief
        </h1>
      </div>
      <p className="text-center text-lg text-foreground/80 mb-8 max-w-2xl">
        Enter a stock ticker symbol to get the latest news headlines and an AI-powered summary of key themes.
      </p>

      <TickerNewsBrief />
    </main>
  );
}

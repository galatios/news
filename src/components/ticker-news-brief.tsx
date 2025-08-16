'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { getNewsSummaryAction } from '@/app/actions';
import type { ActionState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Newspaper, Search, Bot, Smile, Frown, Meh, Quote } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

const initialState: ActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Bot className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Search className="mr-2 h-4 w-4" />
          Get News Brief
        </>
      )}
    </Button>
  );
}

function SentimentDisplay({ sentiment, justification }: { sentiment: 'positive' | 'negative' | 'neutral', justification: string }) {
  const sentimentConfig = {
    positive: {
      icon: Smile,
      label: 'Positive',
      badgeClass: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700',
    },
    negative: {
      icon: Frown,
      label: 'Negative',
      badgeClass: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-700',
    },
    neutral: {
      icon: Meh,
      label: 'Neutral',
      badgeClass: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600',
    },
  };

  const config = sentimentConfig[sentiment];
  const Icon = config.icon;

  return (
    <div className="mt-6">
       <Separator className="my-4" />
      <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
        <Icon className="h-5 w-5 text-muted-foreground" />
        Sentiment Analysis
      </h3>
      <div className="flex items-center gap-4">
        <Badge variant="outline" className={cn("text-sm", config.badgeClass)}>
          {config.label}
        </Badge>
      </div>
        <blockquote className="mt-3 border-l-2 pl-4 italic text-sm text-muted-foreground flex gap-2">
            <Quote className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{justification}</span>
        </blockquote>
    </div>
  );
}


export default function TickerNewsBrief() {
  const [state, formAction] = useActionState(getNewsSummaryAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.summary || state.error) {
      setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [state.summary, state.error]);

  return (
    <div className="w-full max-w-3xl">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper />
            <span>Stock News Analyzer</span>
          </CardTitle>
          <CardDescription>Enter a stock ticker to begin (e.g., AAPL, GOOGL).</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={formAction} className="flex flex-col sm:flex-row gap-2">
            <Input
              name="ticker"
              placeholder="Enter ticker symbol..."
              className="flex-grow"
              defaultValue={state.input}
              required
              aria-label="Stock Ticker"
            />
            <SubmitButton />
          </form>
        </CardContent>
      </Card>
      
      <div ref={resultsRef} className="mt-8">
        {state.error && (
          <div className="animate-in fade-in-0 duration-500">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          </div>
        )}

        {state.summary && (
          <div className="space-y-8">
            <div className="animate-in fade-in-50 slide-in-from-bottom-5 duration-500 fill-mode-forwards">
              <Card className="shadow-lg">
                 <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary">
                    <Bot />
                    AI-Generated Summary for {state.input}
                  </CardTitle>
                  <CardDescription>
                    Generated on {state.timestamp}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/90 leading-relaxed">{state.summary}</p>
                   {state.sentiment && state.sentimentJustification && (
                    <SentimentDisplay sentiment={state.sentiment} justification={state.sentimentJustification} />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

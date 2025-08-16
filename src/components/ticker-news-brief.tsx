'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { getNewsSummaryAction } from '@/app/actions';
import type { ActionState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Newspaper, Search, Bot } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

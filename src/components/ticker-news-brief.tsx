'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getNewsSummaryAction } from '@/app/actions';
import type { ActionState, Article } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, ExternalLink, Newspaper, Search, Bot } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useEffect, useRef } from 'react';
import Image from 'next/image';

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


function ArticleItem({ article }: { article: Article }) {
    return (
        <AccordionItem value={`item-${article.title}`} className="bg-card border-b-0 rounded-lg mb-2 shadow-sm overflow-hidden">
            <AccordionTrigger className="p-4 text-left hover:no-underline data-[state=open]:bg-accent">
                <div className="flex items-start sm:items-center gap-4 w-full">
                    <Image
                        src={article.thumbnailUrl}
                        alt=""
                        data-ai-hint="finance business"
                        width={100}
                        height={56}
                        className="rounded-md object-cover hidden sm:block"
                    />
                    <div className="flex-1 text-left">
                        <h3 className="font-medium text-card-foreground">{article.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{article.publisher}</p>
                    </div>
                </div>
            </AccordionTrigger>
            <AccordionContent className="p-4 pt-0">
                <Button asChild variant="link" className="p-0 h-auto text-primary">
                    <a href={article.link} target="_blank" rel="noopener noreferrer">
                        Read full article
                        <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                </Button>
            </AccordionContent>
        </AccordionItem>
    )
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

        {state.summary && state.articles && (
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
            
            <div className="animate-in fade-in-50 slide-in-from-bottom-5 duration-700 delay-200 fill-mode-forwards">
                <h2 className="text-2xl font-headline font-semibold mb-4 flex items-center gap-2">
                    <Newspaper />
                    <span>Recent Articles</span>
                </h2>
                <Accordion type="single" collapsible className="w-full space-y-2 border-0">
                    {state.articles.map((article, index) => (
                        <ArticleItem key={index} article={article} />
                    ))}
                </Accordion>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

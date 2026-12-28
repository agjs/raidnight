/*
 * Providers and routes. A community's pages live under /c/<slug>/… and are one router; the pages outside any
 * community (start page, sign-in, invite links, the list of communities) are another. Moving between the two
 * is a page load, so each side only ever knows its own addresses.
 */
import { BrowserRouter, useRoutes } from "react-router-dom";

import { QueryClientProvider } from "@tanstack/react-query";

import { currentSlug } from "@/lib/community/community";
import { useReconnectOnce } from "@/lib/reach/Reach.hooks";

import { Loading } from "@/components/core/Loading/index";
import { ToastProvider } from "@/components/ui/Toast/index";

import { queryClient } from "@/app/providers/queryClient";
import { routerBasename } from "@/app/router/router.utils";
import { appRoutes } from "@/app/routes";

function AppRoutes({ slug }: { slug: string | null }) {
  // on every page: a member the bot cannot reach yet is sent through Discord once
  useReconnectOnce();

  return useRoutes(appRoutes(slug));
}

export function App() {
  const slug = currentSlug();

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter basename={routerBasename(slug)}>
          {/* the outline of the whole window stands here while the routes show nothing: before the session is known */}
          <div className='contents'>
            <AppRoutes slug={slug} />
            <Loading variant='screen' />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

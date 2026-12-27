import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClientProvider } from "@tanstack/react-query";

import { useStoryClient } from "./StoryFrame.hooks";

interface IStoryFrameProps {
  children: ReactNode;
}

/*
 * What a primitive needs round it: a query client, so a control can follow the mutation its press started, and a
 * router kept in memory, so a link goes nowhere outside the story.
 */
export function StoryFrame({ children }: IStoryFrameProps) {
  const client = useStoryClient();

  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

export default StoryFrame;

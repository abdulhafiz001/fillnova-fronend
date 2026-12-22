"use client";

import { fetchSubmissions } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useSubmissions(formId: string) {
  return useQuery({
    queryKey: ["submissions", formId],
    queryFn: () => fetchSubmissions(formId),
    enabled: Boolean(formId),
  });
}

export function localCalendarDay(iso: string) {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

import type { Metadata } from "next";
import { DataLineageView } from "@/components/congress/DataLineageView";

export const metadata: Metadata = {
  title: "Data Architecture & RAG Corpus",
  description:
    "Explore Learnescape's OpenStax & NCTB curriculum ingestion pipeline, prerequisite graph, interactive vector search, and isolated simulation benchmarks.",
};

export default function DataPage() {
  return <DataLineageView />;
}

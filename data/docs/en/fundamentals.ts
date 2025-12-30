
import { ArticleSection } from "../../../types";

export const title = "RAG Fundamentals";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "Retrieval-Augmented Generation (RAG) is an architectural framework that combines the generative capabilities of pre-trained Large Language Models (LLMs) with the information retrieval power of external systems. It aims to solve two major issues of LLMs: 'Hallucinations' and 'Outdated Knowledge'."
    },
    {
        type: "subtitle",
        content: "Why do we need RAG?"
    },
    {
        type: "paragraph",
        content: "Traditional LLMs (like GPT-4) have a knowledge cutoff based on their training data. Furthermore, they cannot access private data (like internal corporate documents). While Fine-tuning is an option, it is costly and hard to update in real-time. RAG offers a lightweight alternative: fetch the relevant answers from a knowledge base first, then let the AI summarize them."
    },
    {
        type: "subtitle",
        content: "Core Workflow"
    },
    {
        type: "list",
        content: [
            "Indexing: Document Chunking and Embedding conversion, stored in a Vector Database.",
            "Retrieval: Converting user queries to vectors and searching for the most similar fragments (Top-K).",
            "Generation: Appending retrieved fragments as 'Context' to the Prompt and sending it to the LLM for the final answer."
        ]
    }
];

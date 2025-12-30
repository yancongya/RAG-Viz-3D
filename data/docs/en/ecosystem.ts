
import { ArticleSection } from "../../../types";

export const title = "Mainstream Ecosystem";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "Building a production-grade RAG system usually requires a combination of various tools and frameworks. Here are the most popular choices in the industry."
    },
    {
        type: "subtitle",
        content: "Vector Databases"
    },
    {
        type: "list",
        content: [
            "Pinecone: Managed cloud-native vector database, easy to scale.",
            "Milvus: Open-source and powerful, suitable for large-scale data.",
            "Chroma / LanceDB: Lightweight, great for local development."
        ]
    },
    {
        type: "subtitle",
        content: "Orchestration Frameworks"
    },
    {
        type: "list",
        content: [
            "LangChain: The most popular framework providing rich RAG component chains.",
            "LlamaIndex: Focused on data indexing and retrieval, optimizing data-to-LLM connections."
        ]
    },
    {
        type: "subtitle",
        content: "Embedding Models"
    },
    {
        type: "paragraph",
        content: "Common Embedding models include OpenAI's text-embedding-3-small/large, and open-source models on HuggingFace (e.g., BGE-M3, E5)."
    }
];


import { ArticleSection } from "../../../types";

export const title = "主流工具生态";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "构建一个生产级的 RAG 系统通常需要结合多种工具和框架。以下是目前业界最流行的技术栈选择。"
    },
    {
        type: "subtitle",
        content: "向量数据库 (Vector Databases)"
    },
    {
        type: "list",
        content: [
            "Pinecone: 托管型云原生向量数据库，易于扩展。",
            "Milvus: 开源且功能强大的向量数据库，适合大规模数据。",
            "Chroma / LanceDB: 轻量级，适合本地开发和中小型应用。"
        ]
    },
    {
        type: "subtitle",
        content: "编排框架 (Frameworks)"
    },
    {
        type: "list",
        content: [
            "LangChain: 最流行的 LLM 应用开发框架，提供了丰富的 RAG 组件链。",
            "LlamaIndex: 专注于数据索引和检索，优化了数据与 LLM 的连接。"
        ]
    },
    {
        type: "subtitle",
        content: "Embedding 模型"
    },
    {
        type: "paragraph",
        content: "常用的 Embedding 模型包括 OpenAI 的 text-embedding-3-small/large，以及 HuggingFace 上的开源模型（如 BGE-M3, E5）。"
    }
];

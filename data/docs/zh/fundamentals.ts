
import { ArticleSection } from "../../../types";

export const title = "RAG 核心原理";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "检索增强生成（Retrieval-Augmented Generation, RAG）是一种结合了预训练大语言模型（LLM）的生成能力与外部检索系统信息优势的技术架构。它旨在解决 LLM 面临的“知识幻觉”和“知识过时”两大痛点。"
    },
    {
        type: "subtitle",
        content: "为什么我们需要 RAG？"
    },
    {
        type: "paragraph",
        content: "传统的 LLM（如 GPT-4）的知识截止于其训练数据的结束时间。此外，对于私有数据（如企业内部文档），通用模型无法直接访问。微调（Fine-tuning）虽然是一种方法，但成本高昂且难以实时更新。RAG 提供了一种轻量级的替代方案：在提问时，先去知识库里“抄答案”，再让 AI 整理输出。"
    },
    {
        type: "subtitle",
        content: "核心工作流"
    },
    {
        type: "list",
        content: [
            "Indexing (索引): 将文档切片（Chunking）并转换为向量（Embedding），存储在向量数据库中。",
            "Retrieval (检索): 接收用户问题，转换为向量，在数据库中搜索最相似的片段（Top-K）。",
            "Generation (生成): 将检索到的片段作为“上下文（Context）”拼接到 Prompt 中，发送给 LLM 生成最终回答。"
        ]
    }
];


import { ArticleSection } from "../../../types";

export const title = "应用使用指南";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "本应用 RAG Viz 3D 是一个纯前端的教育性演示工具。它模拟了 RAG 的完整生命周期，帮助开发者直观理解向量空间的概念。"
    },
    {
        type: "subtitle",
        content: "功能模块说明"
    },
    {
        type: "list",
        content: [
            "1. 数据摄入 (Upload): 支持上传 .txt 或 .md 文件。系统会将其读入内存。",
            "2. 向量化 (Processing): 模拟 Embedding 过程。这里使用了 FNV-1a 哈希算法将文本映射到 3D 坐标，确保相同的文本总是出现在相同的位置。",
            "3. 3D 空间 (Visualization): 所有的知识片段在 3D 空间中呈现。您可以双击节点聚焦，或者拖动背景旋转视角。",
            "4. 智能检索 (Search): 输入关键词，系统会生成一个红色的查询向量，并根据欧几里得距离寻找最近的绿色知识节点。"
        ]
    },
    {
        type: "subtitle",
        content: "操作技巧"
    },
    {
        type: "paragraph",
        content: "在检索结果页面，您可以调整右侧的“相似度阈值”滑块，来过滤掉相关性较低的结果。点击结果列表中的条目，摄像机会自动聚焦到对应的 3D 节点上。"
    }
];

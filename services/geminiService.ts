
import { VectorNode } from "../types";

// === 本地 RAG 模拟服务 ===
// 这是一个纯前端的模拟实现，用于演示 RAG (检索增强生成) 的核心原理。
// 它不调用任何外部 API (如 OpenAI 或 Google Gemini)，所有数据均在浏览器内存中处理。

/**
 * 核心算法：本地确定性位置生成器
 * 使用哈希算法将文本映射到 3D 坐标，模拟 Embedding 过程。
 * 相同的文本总是会映射到相同的坐标。
 */
export const generatePosition = (text: string): [number, number, number] => {
    let hash = 0;
    // 增加一点盐值让查询和原文即使完全一样也稍微错开一点点，避免重叠
    const salt = text.length > 50 ? 0 : 12345; 
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i) + salt;
      hash |= 0;
    }
    
    // 将哈希值分解为 x, y, z 并归一化到 -10 到 10 的区间
    const normalize = (val: number) => ((Math.abs(val) % 1000) / 1000) * 20 - 10;
    
    const x = normalize(hash);
    const y = normalize(hash >> 8); 
    const z = normalize(hash >> 16);
    
    return [x, y, z];
}

/**
 * 本地模拟向量化：文本分块 (Chunking) + 坐标映射
 */
export const vectorizeTextChunks = async (text: string): Promise<VectorNode[]> => {
  // 1. 简单的按行分块
  const chunks = text.split('\n').filter(line => line.trim().length > 2);

  // 2. 模拟处理延迟 (为了 UI 效果，展示“正在处理”的状态)
  await new Promise(resolve => setTimeout(resolve, 500));

  return chunks.map((chunk, index) => {
    return {
      id: `node-${index}`,
      text: chunk.trim(),
      position: generatePosition(chunk.trim())
    };
  });
};

/**
 * 本地模拟语义检索：关键词匹配 + 随机加权
 * 在真实的 RAG 中，这一步计算的是向量之间的余弦相似度 (Cosine Similarity)。
 * 在此演示中，我们使用关键词重合度来模拟相似性。
 */
export const searchVectors = async (query: string, nodes: VectorNode[]): Promise<VectorNode[]> => {
  // 模拟计算耗时
  await new Promise(resolve => setTimeout(resolve, 800));

  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);

  const scoredNodes = nodes.map(node => {
    const text = node.text.toLowerCase();
    let matchCount = 0;
    
    // 简单的关键词匹配
    queryTerms.forEach(term => {
      if (text.includes(term)) {
        matchCount += 1;
        // 如果完全匹配加分更多
        if (text === term) matchCount += 2;
      }
    });

    // 计算基础分数
    let score = 0;
    if (queryTerms.length > 0) {
        score = Math.min(matchCount / queryTerms.length, 1.0);
    }

    // 增加一点随机扰动模拟“语义”模糊性 (因为单纯关键词匹配在 Demo 中可能匹配太少，导致可视化效果不佳)
    if (score > 0) {
        score = score * 0.8 + Math.random() * 0.2; 
    } else {
        // 如果完全没匹配，给一个极低的随机分，保证雷达扫描能扫到一些东西，增加视觉反馈
        score = Math.random() * 0.1; 
    }

    return {
      ...node,
      score: score
    };
  });

  // 按分数降序排列
  return scoredNodes.sort((a, b) => (b.score || 0) - (a.score || 0));
};

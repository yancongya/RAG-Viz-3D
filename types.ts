
export enum AppStep {
  UPLOAD = 0,
  PROCESSING = 1,
  VISUALIZATION = 2,
  SEARCH = 3,
  RESULT = 4
}

export interface VectorNode {
  id: string;
  text: string;
  position: [number, number, number]; // x, y, z
  score?: number; // Similarity score for search
}

export interface ProcessingStatus {
  isProcessing: boolean;
  message: string;
  progress: number;
  logs: string[]; // Terminal logs
}

export interface RagState {
  rawText: string;
  nodes: VectorNode[];
  query: string;
  queryPosition?: [number, number, number]; // Position of the query in vector space
  searchResults: VectorNode[];
  scanningNodeId?: string | null; // Currently scanned node ID for animation
  selectedNodeId?: string | null; // Node user clicked on to focus
  similarityThreshold: number; // Filter threshold for visualization and results
}

export type Language = 'zh' | 'en';

export interface ArticleSection {
  type: 'paragraph' | 'subtitle' | 'list' | 'code';
  content: string | string[];
}

export interface Article {
  id: string;
  titles: { zh: string; en: string };
  content: {
    zh: ArticleSection[];
    en: ArticleSection[];
  };
}

export const STEP_DESCRIPTIONS = {
  zh: {
    [AppStep.UPLOAD]: {
      title: "1. 数据摄入",
      desc: "上传或使用模板文档。系统将读取内容，为构建私有知识库索引做准备。"
    },
    [AppStep.PROCESSING]: {
      title: "2. 本地向量化",
      desc: "在浏览器本地将文本切片，并使用确定性哈希算法将其转换为高维向量坐标。"
    },
    [AppStep.VISUALIZATION]: {
      title: "3. 向量空间",
      desc: "进入 3D 视图。所有知识节点根据语义相似度分布，距离越近代表关联性越强。"
    },
    [AppStep.SEARCH]: {
      title: "4. 智能检索",
      desc: "输入问题后，系统定位查询向量（红色），并扫描邻近的知识节点（绿色）进行匹配。"
    },
    [AppStep.RESULT]: {
      title: "5. 上下文提取",
      desc: "根据距离排序，提取最相关的文档片段作为 Context，这通常是 RAG 发送给 LLM 的最终输入。"
    }
  },
  en: {
    [AppStep.UPLOAD]: {
      title: "1. Data Ingestion",
      desc: "Upload or use templates. The system prepares content for private knowledge base indexing."
    },
    [AppStep.PROCESSING]: {
      title: "2. Vectorization",
      desc: "Chunks text locally and converts it into high-dimensional vectors using hashing algorithms."
    },
    [AppStep.VISUALIZATION]: {
      title: "3. Vector Space",
      desc: "Enter 3D view. Nodes are distributed by semantic similarity; closer nodes mean stronger relevance."
    },
    [AppStep.SEARCH]: {
      title: "4. Retrieval",
      desc: "Input a query. The system locates the query vector (Red) and scans nearby nodes (Green)."
    },
    [AppStep.RESULT]: {
      title: "5. Extraction",
      desc: "Extracts the most relevant context fragments based on distance, simulating the RAG input for LLMs."
    }
  }
};
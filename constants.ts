
export const SAMPLE_TEXT = `人工智能（Artificial Intelligence，简称 AI）的历史始于古代，当时充满了关于工匠赋予人造物智能或意识的神话、故事和传说。
现代人工智能的种子是由古典哲学家播下的，他们试图将人类思维描述为一个符号系统。
人工智能研究领域于 1956 年夏季在新罕布什尔州汉诺威的达特茅斯学院校园举行的一次研讨会上正式成立。
进入 21 世纪，随着计算机能力的提升、大数据的涌现以及理论理解的进步，人工智能技术经历了复兴。
机器学习是人工智能的一个子集。它侧重于使用数据和算法来模仿人类的学习方式，从而逐渐提高其准确性。
深度学习是机器学习方法大家族的一部分，它基于具有表征学习能力的人工神经网络。
自然语言处理（NLP）是语言学、计算机科学和人工智能的一个子领域，关注计算机与人类语言之间的交互。
计算机视觉是一个跨学科的科学领域，涉及如何使计算机从数字图像或视频中获得高层次的理解。
机器人学是计算机科学和工程学的一个跨学科分支。机器人学涉及机器人的设计、构造、操作和使用。
人工智能伦理是技术伦理的一个分支，关注人类在设计、构建、使用和对待人工智能体时的道德行为。`;

export const TRANSLATIONS = {
    zh: {
        appTitle: "RAG Viz 3D",
        uploadTitle: "知识库导入",
        pastePlaceholder: "在此处粘贴文本...",
        uploadBtn: "上传文件",
        sampleBtn: "示例数据",
        startEngine: "启动本地引擎",
        reset: "重置",
        contextContext: "检索上下文",
        threshold: "相似度阈值",
        noResults: "无匹配结果",
        aiThinking: "AI 思考中...",
        inputPlaceholder: "向知识库提问 (例如: 人工智能的历史)...",
        footer: "Local RAG Simulation • Pure Client-Side Logic • 3D Vector Space",
        docsBtn: "文档",
        vizBtn: "演示",
        logs: {
            fileLoaded: "文件已加载",
            sampleLoaded: "示例数据已加载至内存。",
            initEngine: "初始化 RAG 本地处理引擎...",
            chunking: "正在对文档进行分块 (Chunking)...",
            hashing: "计算本地 Embedding 哈希...",
            generated: "处理成功: 生成 {n} 个向量节点。",
            indexing: "构建空间索引...",
            ready: "就绪",
            queryReceived: "接收用户查询",
            tokenizing: "查询词法分析...",
            queryVector: "生成查询向量...",
            projecting: "投影至向量空间...",
            knn: "启动最近邻搜索 (KNN)...",
            scanning: "空间扫描中...",
            reranking: "重排序完成。",
            generating: "生成回答...",
            complete: "完成",
            resetView: "重置检索视图。",
            locate: "定位节点",
            locateDouble: "双击定位节点"
        },
        status: {
            init: "系统初始化...",
            slicing: "文本切片处理...",
            vectorizing: "生成向量坐标...",
            indexing: "构建空间索引...",
            ready: "就绪",
            analyzing: "查询词法分析...",
            generatingVector: "生成查询向量...",
            projecting: "投影至向量空间...",
            calculating: "向量距离计算...",
            scanning: "空间扫描中...",
            analyzingNode: "分析节点",
            generatingAnswer: "生成回答...",
            complete: "完成"
        },
        steps: {
            upload: "数据摄入",
            processing: "向量化",
            visualization: "3D 空间",
            search: "智能检索"
        }
    },
    en: {
        appTitle: "RAG Viz 3D",
        uploadTitle: "Knowledge Base Import",
        pastePlaceholder: "Paste text here...",
        uploadBtn: "Upload File",
        sampleBtn: "Sample Data",
        startEngine: "Start Local Engine",
        reset: "Reset",
        contextContext: "Retrieved Context",
        threshold: "Similarity Threshold",
        noResults: "No matching results",
        aiThinking: "AI Thinking...",
        inputPlaceholder: "Ask the knowledge base (e.g., History of AI)...",
        footer: "Local RAG Simulation • Pure Client-Side Logic • 3D Vector Space",
        docsBtn: "Docs",
        vizBtn: "Demo",
        logs: {
            fileLoaded: "File loaded",
            sampleLoaded: "Sample data loaded into memory.",
            initEngine: "Initializing Local RAG Engine...",
            chunking: "Chunking documents...",
            hashing: "Calculating Local Embedding Hashes...",
            generated: "Success: Generated {n} vector nodes.",
            indexing: "Building Spatial Index...",
            ready: "Ready",
            queryReceived: "Query received",
            tokenizing: "Query Tokenization...",
            queryVector: "Generating Query Vector...",
            projecting: "Projecting to Vector Space...",
            knn: "Initiating Nearest Neighbor Search (KNN)...",
            scanning: "Scanning space...",
            reranking: "Re-ranking complete.",
            generating: "Generating response...",
            complete: "Complete",
            resetView: "Reset visualization view.",
            locate: "Locating node",
            locateDouble: "Double-click locating node"
        },
        status: {
            init: "System Initializing...",
            slicing: "Text Slicing...",
            vectorizing: "Generating Coordinates...",
            indexing: "Building Index...",
            ready: "Ready",
            analyzing: "Tokenizing...",
            generatingVector: "Generating Vector...",
            projecting: "Projecting...",
            calculating: "Calculating Distance...",
            scanning: "Scanning...",
            analyzingNode: "Analyzing Node",
            generatingAnswer: "Generating Answer...",
            complete: "Complete"
        },
        steps: {
            upload: "Ingestion",
            processing: "Vectorization",
            visualization: "3D Space",
            search: "Retrieval"
        }
    }
};
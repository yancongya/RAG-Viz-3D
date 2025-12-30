
import React from 'react';
import { X, BookOpen, Code, Cpu, Layers, Zap, MousePointer, Search, Box } from 'lucide-react';
import { Language } from '../types';

interface GuideProps {
    isOpen: boolean;
    onClose: () => void;
    lang: Language;
    isDarkMode: boolean;
}

// --- MDX-like Components for Styling ---

const Section: React.FC<{ title: string; icon?: React.ElementType; children: React.ReactNode; isDarkMode: boolean }> = ({ title, icon: Icon, children, isDarkMode }) => (
    <div className="mb-12 animate-in slide-in-from-bottom-4 duration-700">
        <h2 className={`text-2xl font-bold mb-6 flex items-center gap-3 border-b pb-2 ${isDarkMode ? 'text-white border-gray-800' : 'text-gray-900 border-gray-200'}`}>
            {Icon && <Icon className={`w-6 h-6 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`} />}
            {title}
        </h2>
        <div className={`leading-relaxed space-y-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {children}
        </div>
    </div>
);

const SubTitle: React.FC<{ children: React.ReactNode; isDarkMode: boolean }> = ({ children, isDarkMode }) => (
    <h3 className={`text-lg font-semibold mt-6 mb-3 ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>{children}</h3>
);

const Paragraph: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <p className="text-base leading-7">{children}</p>
);

const CodeBlock: React.FC<{ children: React.ReactNode; isDarkMode: boolean }> = ({ children, isDarkMode }) => (
    <pre className={`p-4 rounded-lg overflow-x-auto font-mono text-sm my-4 border ${isDarkMode ? 'bg-black/50 border-gray-800 text-green-400' : 'bg-gray-100 border-gray-200 text-pink-600'}`}>
        <code>{children}</code>
    </pre>
);

const List: React.FC<{ items: string[]; isDarkMode: boolean }> = ({ items, isDarkMode }) => (
    <ul className="space-y-2 my-4">
        {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
                <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${isDarkMode ? 'bg-cyber-accent' : 'bg-sky-500'}`} />
                <span>{item}</span>
            </li>
        ))}
    </ul>
);

const Tag: React.FC<{ children: React.ReactNode; isDarkMode: boolean }> = ({ children, isDarkMode }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium mr-2 mb-2 ${isDarkMode ? 'bg-cyber-500/20 text-cyber-accent border border-cyber-500/50' : 'bg-sky-100 text-sky-800 border border-sky-200'}`}>
        {children}
    </span>
);

// --- Content Data ---

const DOC_CONTENT = {
    zh: {
        title: "使用指南 & 原理说明",
        sections: [
            {
                title: "关于 RAG Viz 3D",
                icon: BookOpen,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>
                            这是一个用于展示 <strong>检索增强生成 (RAG)</strong> 核心工作流的 3D 可视化实验工具。
                            它通过直观的视觉反馈，帮助开发者和初学者理解非结构化文本是如何被转化为数学向量，并在高维空间中进行检索匹配的。
                        </Paragraph>
                    </>
                )
            },
            {
                title: "如何使用",
                icon: MousePointer,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>您可以按照底部导航栏的步骤顺序进行体验：</Paragraph>
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">1. 数据摄入 <span className="opacity-50 text-xs">(Upload)</span></div>
                                <div className="text-sm opacity-80">上传 TXT/MD 文件，或直接点击“示例数据”加载预设的人工智能历史文本。</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">2. 向量化 <span className="opacity-50 text-xs">(Processing)</span></div>
                                <div className="text-sm opacity-80">观察系统如何将文本切分为片段 (Chunking)，并将其映射为空间坐标。</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">3. 3D 空间 <span className="opacity-50 text-xs">(Visualization)</span></div>
                                <div className="text-sm opacity-80">双击节点聚焦。拖动鼠标旋转视角，滚轮缩放，感受语义空间的分布。</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">4. 智能检索 <span className="opacity-50 text-xs">(Search)</span></div>
                                <div className="text-sm opacity-80">输入问题（如“机器学习”），观察查询向量（红色）如何通过余弦相似度“吸附”相关节点。</div>
                             </div>
                        </div>
                    </>
                )
            },
            {
                title: "运行原理 (Under the Hood)",
                icon: Layers,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>为了保证纯前端运行且无需 API Key，本项目使用了一套<strong>确定性模拟算法</strong>来演示 RAG 原理：</Paragraph>
                        
                        <SubTitle isDarkMode={isDarkMode}>Embedding (嵌入)</SubTitle>
                        <Paragraph>
                            真实的 RAG 使用如 OpenAI `text-embedding-3` 等模型将文本转换为 1536 维向量。
                            本项目使用 <strong>FNV-1a 哈希算法</strong> 的变体，将文本字符串确定性地映射到 3D 坐标系 (x, y, z)。
                            这意味着相同的文本总是出现在相同的位置。
                        </Paragraph>

                        <SubTitle isDarkMode={isDarkMode}>Vector Search (向量搜索)</SubTitle>
                        <Paragraph>
                            当您输入查询时：
                        </Paragraph>
                        <List isDarkMode={isDarkMode} items={[
                            "Query Vector: 系统首先计算查询文本的 3D 坐标。",
                            "Distance Calculation: 遍历所有知识库节点，计算欧几里得距离或余弦相似度。",
                            "Ranking: 找出距离最近的 Top-K 个节点作为召回结果。",
                            "Context: 这些节点的内容即为发送给 LLM 的 Context。"
                        ]} />
                        <CodeBlock isDarkMode={isDarkMode}>
                            {`// 核心逻辑伪代码\nconst queryVec = embed(userQuery);\nconst relevantDocs = database.map(doc => ({\n  doc,\n  score: cosineSimilarity(queryVec, doc.vector)\n})).sort((a, b) => b.score - a.score);`}
                        </CodeBlock>
                    </>
                )
            },
            {
                title: "技术栈",
                icon: Cpu,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>本项目基于现代 React 生态构建，追求极致的性能与视觉效果。</Paragraph>
                        <div className="flex flex-wrap mt-4">
                            {['React 18', 'TypeScript', 'Three.js', '@react-three/fiber', 'Tailwind CSS', 'Lucide React', 'Vite'].map(tech => (
                                <Tag key={tech} isDarkMode={isDarkMode}>{tech}</Tag>
                            ))}
                        </div>
                    </>
                )
            }
        ]
    },
    en: {
        title: "Guide & Documentation",
        sections: [
            {
                title: "About RAG Viz 3D",
                icon: BookOpen,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>
                            This is a 3D visualization tool designed to demonstrate the core workflow of <strong>Retrieval-Augmented Generation (RAG)</strong>.
                            It provides intuitive visual feedback on how unstructured text is transformed into mathematical vectors and matched in high-dimensional space.
                        </Paragraph>
                    </>
                )
            },
            {
                title: "How to Use",
                icon: MousePointer,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>Follow the steps in the bottom navigation bar:</Paragraph>
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">1. Ingestion <span className="opacity-50 text-xs">(Upload)</span></div>
                                <div className="text-sm opacity-80">Upload TXT/MD files or use "Sample Data" to load preset history of AI text.</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">2. Processing <span className="opacity-50 text-xs">(Vectorization)</span></div>
                                <div className="text-sm opacity-80">Watch how the system chunks text and maps it to spatial coordinates.</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">3. 3D Space <span className="opacity-50 text-xs">(Visualization)</span></div>
                                <div className="text-sm opacity-80">Double-click nodes to focus. Drag to rotate, scroll to zoom, and feel the semantic distribution.</div>
                             </div>
                             <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'}`}>
                                <div className="font-bold mb-1 flex items-center gap-2">4. Retrieval <span className="opacity-50 text-xs">(Search)</span></div>
                                <div className="text-sm opacity-80">Enter a query (e.g., "Machine Learning") and watch the Query Vector (Red) attract relevant nodes.</div>
                             </div>
                        </div>
                    </>
                )
            },
            {
                title: "Under the Hood",
                icon: Layers,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>To ensure pure client-side execution without API keys, this project uses a <strong>deterministic simulation algorithm</strong>:</Paragraph>
                        
                        <SubTitle isDarkMode={isDarkMode}>Embedding</SubTitle>
                        <Paragraph>
                            Real RAG uses models like OpenAI `text-embedding-3` to create 1536-dim vectors.
                            This project uses a variant of the <strong>FNV-1a Hash Algorithm</strong> to deterministically map text strings to 3D coordinates (x, y, z).
                            This means the same text always appears at the same location.
                        </Paragraph>

                        <SubTitle isDarkMode={isDarkMode}>Vector Search</SubTitle>
                        <Paragraph>
                            When you input a query:
                        </Paragraph>
                        <List isDarkMode={isDarkMode} items={[
                            "Query Vector: The system calculates the 3D coordinate of your query text.",
                            "Distance Calculation: Iterates through all nodes, calculating Euclidean distance or Cosine Similarity.",
                            "Ranking: Finds the Top-K closest nodes.",
                            "Context: The content of these nodes becomes the context sent to the LLM."
                        ]} />
                         <CodeBlock isDarkMode={isDarkMode}>
                            {`// Pseudo-code\nconst queryVec = embed(userQuery);\nconst relevantDocs = database.map(doc => ({\n  doc,\n  score: cosineSimilarity(queryVec, doc.vector)\n})).sort((a, b) => b.score - a.score);`}
                        </CodeBlock>
                    </>
                )
            },
            {
                title: "Tech Stack",
                icon: Cpu,
                content: (isDarkMode: boolean) => (
                    <>
                        <Paragraph>Built on the modern React ecosystem for performance and aesthetics.</Paragraph>
                        <div className="flex flex-wrap mt-4">
                            {['React 18', 'TypeScript', 'Three.js', '@react-three/fiber', 'Tailwind CSS', 'Lucide React', 'Vite'].map(tech => (
                                <Tag key={tech} isDarkMode={isDarkMode}>{tech}</Tag>
                            ))}
                        </div>
                    </>
                )
            }
        ]
    }
};

export const Guide: React.FC<GuideProps> = ({ isOpen, onClose, lang, isDarkMode }) => {
    if (!isOpen) return null;

    const content = DOC_CONTENT[lang];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={onClose}
            />
            
            {/* Modal Container */}
            <div className={`relative w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 slide-in-from-bottom-4 duration-300
                ${isDarkMode ? 'bg-cyber-900 border border-cyber-500/50 text-white' : 'bg-white border border-gray-200 text-gray-900'}
            `}>
                
                {/* Header */}
                <div className={`flex items-center justify-between px-8 py-5 border-b z-10 shrink-0 ${isDarkMode ? 'bg-cyber-800/80 border-cyber-700' : 'bg-white/90 border-gray-100'}`}>
                    <div className="flex items-center gap-3">
                         <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-cyber-500/20 text-cyber-accent' : 'bg-sky-100 text-sky-600'}`}>
                            <BookOpen className="w-6 h-6" />
                         </div>
                         <h1 className="text-xl font-bold tracking-tight">{content.title}</h1>
                    </div>
                    <button 
                        onClick={onClose}
                        className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'}`}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 custom-scrollbar">
                    <div className="max-w-3xl mx-auto pb-12">
                        {content.sections.map((section, idx) => (
                            <Section 
                                key={idx} 
                                title={section.title} 
                                icon={section.icon} 
                                isDarkMode={isDarkMode}
                            >
                                {section.content(isDarkMode)}
                            </Section>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className={`px-8 py-4 text-xs text-center border-t shrink-0 ${isDarkMode ? 'bg-cyber-900 border-cyber-800 text-gray-500' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                    RAG Viz 3D • Documentation & Guide
                </div>
            </div>
        </div>
    );
};

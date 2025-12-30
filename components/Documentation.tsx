
import React, { useState, useEffect } from 'react';
import { FileText, ChevronRight, Hash, Terminal } from 'lucide-react';
import { Language } from '../types';
import { marked } from 'marked';

interface DocumentationProps {
    lang: Language;
    isDarkMode: boolean;
}

// Define article metadata
const ARTICLES = [
    {
        id: "guide",
        titles: {
            zh: "应用使用指南",
            en: "App Usage Guide"
        }
    },
    {
        id: "fundamentals",
        titles: {
            zh: "基础概念",
            en: "Fundamentals"
        }
    },
    {
        id: "ecosystem",
        titles: {
            zh: "生态系统",
            en: "Ecosystem"
        }
    }
];

export const Documentation: React.FC<DocumentationProps> = ({ lang, isDarkMode }) => {
    const [activeArticleId, setActiveArticleId] = useState<string>(ARTICLES[0].id);
    const [activeContent, setActiveContent] = useState<string>('');

    const activeArticle = ARTICLES.find(a => a.id === activeArticleId) || ARTICLES[0];

    useEffect(() => {
        const loadContent = async () => {
            try {
                // Fetch the markdown file content from public/docs
                const response = await fetch(`./docs/${lang}/${activeArticleId}.md`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch ${activeArticleId} in ${lang}`);
                }
                const markdownText = await response.text();
                // Convert markdown to HTML
                const htmlContent = marked.parse(markdownText);
                setActiveContent(htmlContent);
            } catch (error) {
                console.error(`Failed to load content for ${activeArticleId} in ${lang}:`, error);
                setActiveContent('Failed to load content');
            }
        };

        loadContent();
    }, [activeArticleId, lang]);

    return (
        <div className={`w-full h-full flex flex-col md:flex-row overflow-hidden animate-in fade-in duration-500 ${isDarkMode ? 'bg-cyber-900' : 'bg-gray-50'}`}>

            {/* Sidebar Navigation */}
            <div className={`w-full md:w-64 flex-shrink-0 flex flex-col border-r overflow-y-auto ${isDarkMode ? 'bg-cyber-800/50 border-cyber-700' : 'bg-white border-gray-200'}`}>
                <div className={`p-6 border-b ${isDarkMode ? 'border-cyber-700' : 'border-gray-100'}`}>
                    <h2 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        <FileText className="w-4 h-4" />
                        DOCS / 文章列表
                    </h2>
                </div>
                <div className="flex-1 p-4 space-y-2">
                    {ARTICLES.map((article) => (
                        <button
                            key={article.id}
                            onClick={() => setActiveArticleId(article.id)}
                            className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-all duration-200 flex items-center justify-between group
                                ${activeArticleId === article.id
                                    ? (isDarkMode ? 'bg-cyber-500/20 text-cyber-accent border border-cyber-500/50' : 'bg-sky-50 text-sky-700 border border-sky-200')
                                    : (isDarkMode ? 'text-gray-400 hover:bg-white/5 hover:text-gray-200' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')
                                }
                            `}
                        >
                            <span>{article.titles[lang]}</span>
                            {activeArticleId === article.id && <ChevronRight className="w-4 h-4" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-12 pb-32">
                <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500 key-[activeArticleId]">
                    {/* Article Header */}
                    <header className="mb-8 border-b pb-8 border-dashed border-opacity-30 border-gray-500">
                        <div className={`text-xs font-mono mb-2 opacity-50 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`}>
                            {activeArticle.id.toUpperCase()}
                        </div>
                        <h1 className={`text-3xl md:text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {activeArticle.titles[lang]}
                        </h1>
                    </header>

                    {/* Article Body */}
                    <div className="space-y-8">
                        {activeContent ? (
                            <div
                                className={`prose ${isDarkMode ? 'prose-invert' : ''} max-w-none`}
                                dangerouslySetInnerHTML={{ __html: activeContent }}
                            />
                        ) : (
                            <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading content...</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

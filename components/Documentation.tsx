
import React, { useState } from 'react';
import { FileText, ChevronRight, Hash, Terminal } from 'lucide-react';
import { Article, Language } from '../types';
import { ARTICLES } from '../data/articles';

interface DocumentationProps {
    lang: Language;
    isDarkMode: boolean;
}

export const Documentation: React.FC<DocumentationProps> = ({ lang, isDarkMode }) => {
    const [activeArticleId, setActiveArticleId] = useState<string>(ARTICLES[0].id);

    const activeArticle = ARTICLES.find(a => a.id === activeArticleId) || ARTICLES[0];
    const content = activeArticle.content[lang];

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
                        {content.map((section, idx) => {
                            switch (section.type) {
                                case 'subtitle':
                                    return (
                                        <h3 key={idx} className={`text-xl font-bold mt-8 flex items-center gap-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                            <Hash className={`w-5 h-5 ${isDarkMode ? 'text-cyber-500' : 'text-gray-400'}`} />
                                            {section.content}
                                        </h3>
                                    );
                                case 'list':
                                    return (
                                        <ul key={idx} className={`space-y-3 p-4 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                                            {Array.isArray(section.content) && section.content.map((item, i) => (
                                                <li key={i} className={`flex items-start gap-3 text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${isDarkMode ? 'bg-cyber-success' : 'bg-sky-500'}`} />
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    );
                                case 'code':
                                    return (
                                        <div key={idx} className={`rounded-lg border overflow-hidden my-4 ${isDarkMode ? 'bg-black/80 border-gray-800' : 'bg-gray-900 border-gray-800'}`}>
                                            <div className="bg-white/5 px-4 py-1 border-b border-white/10 flex items-center gap-2 text-xs text-gray-400">
                                                <Terminal className="w-3 h-3" />
                                                <span>Code</span>
                                            </div>
                                            <pre className="p-4 overflow-x-auto text-sm font-mono text-green-400">
                                                <code>{section.content}</code>
                                            </pre>
                                        </div>
                                    )
                                case 'paragraph':
                                default:
                                    return (
                                        <p key={idx} className={`text-base leading-8 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                                            {section.content}
                                        </p>
                                    );
                            }
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, ChevronRight, Hash, Terminal, Sun, Moon } from 'lucide-react';
import { Language } from '../types';
import { marked } from 'marked';

interface DocsRouteProps {
    isDarkMode: boolean;
    lang: Language;
    setLang: (lang: Language) => void;
    setIsDarkMode: (dark: boolean) => void;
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

export const DocsRoute: React.FC<DocsRouteProps> = ({ isDarkMode, lang, setLang, setIsDarkMode }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [activeArticleId, setActiveArticleId] = useState<string>(ARTICLES[0].id);
    const [activeContent, setActiveContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // Extract article ID from URL path
    useEffect(() => {
        const pathParts = location.pathname.split('/');
        const articleId = pathParts[pathParts.length - 1];

        // Check if it's a valid article ID
        const validArticle = ARTICLES.find(a => a.id === articleId);
        if (validArticle) {
            setActiveArticleId(articleId);
        } else if (articleId === 'docs') {
            // If just /docs, default to first article
            setActiveArticleId(ARTICLES[0].id);
        }
    }, [location.pathname]);

    useEffect(() => {
        const loadContent = async () => {
            setIsLoading(true);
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
            } finally {
                setIsLoading(false);
            }
        };

        loadContent();
    }, [activeArticleId, lang]);

    const activeArticle = ARTICLES.find(a => a.id === activeArticleId) || ARTICLES[0];

    const handleArticleChange = (articleId: string) => {
        setActiveArticleId(articleId);
        // Update URL without causing full page reload
        navigate(`/docs/${articleId}`, { replace: true });
    };

    return (
        <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDarkMode ? 'bg-cyber-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
            {/* Header */}
            <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${isDarkMode ? 'bg-cyber-900/80 border-cyber-700' : 'bg-white/80 border-gray-200'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo / Title */}
                        <div className="flex items-center gap-2">
                            <img
                                src={isDarkMode ? "/logo-dark.svg" : "/logo-light.svg"}
                                alt="RAG Viz 3D Logo"
                                className="w-8 h-8 cursor-pointer"
                                onClick={() => navigate('/')}
                            />
                            <h1
                                onClick={() => navigate('/')}
                                className={`text-xl font-bold bg-clip-text text-transparent select-none cursor-pointer transition-transform active:scale-95 hover:brightness-125 duration-300 ${isDarkMode ? 'bg-gradient-to-r from-cyber-accent to-purple-400' : 'bg-gradient-to-r from-sky-600 to-indigo-600'}`}
                            >
                                RAG Viz 3D
                            </h1>
                        </div>

                        {/* Controls (Theme / Lang / Back) */}
                        <div className="flex items-center gap-2">
                            {/* Back to main app */}
                            <button
                                onClick={() => navigate('/')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-300 flex items-center gap-2
                                    ${isDarkMode
                                        ? 'bg-cyber-500 text-white border-cyber-400 hover:bg-cyber-600'
                                        : 'bg-sky-500 text-white border-sky-600 hover:bg-sky-600'
                                    }
                                `}
                            >
                                <Terminal className="w-4 h-4" />
                                {lang === 'zh' ? '返回应用' : 'Back to App'}
                            </button>

                            <div className={`w-px h-4 mx-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>

                            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${isDarkMode ? 'hover:bg-white/10 text-yellow-300 hover:shadow-[0_0_10px_rgba(253,224,71,0.3)]' : 'hover:bg-black/5 text-slate-700 hover:shadow-lg'}`}>
                                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            </button>
                            <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className={`p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 font-bold text-xs ${isDarkMode ? 'hover:bg-white/10 text-cyber-accent hover:shadow-[0_0_10px_rgba(0,240,255,0.3)]' : 'hover:bg-black/5 text-sky-600 hover:shadow-lg'}`}>
                                {lang === 'zh' ? 'EN' : '中'}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Navigation */}
                <div className={`w-64 flex-shrink-0 hidden md:block border-r transition-colors duration-300 ${isDarkMode ? 'bg-cyber-800/50 border-cyber-700' : 'bg-white border-gray-200'}`}>
                    <div className={`p-4 border-b ${isDarkMode ? 'border-cyber-700' : 'border-gray-100'}`}>
                        <h2 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            <FileText className="w-4 h-4" />
                            DOCS / 文章列表
                        </h2>
                    </div>
                    <div className="p-4 space-y-2">
                        {ARTICLES.map((article) => (
                            <button
                                key={article.id}
                                onClick={() => handleArticleChange(article.id)}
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
                <div className="flex-1 overflow-y-auto p-6 md:p-8 transition-colors duration-300">
                    <div className="max-w-4xl mx-auto">
                        {/* Article Header */}
                        <header className="mb-8 border-b pb-8 border-dashed border-opacity-30 border-gray-500 transition-colors duration-300">
                            <div className={`text-xs font-mono mb-2 opacity-50 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`}>
                                {activeArticle.id.toUpperCase()}
                            </div>
                            <h1 className={`text-3xl md:text-4xl font-bold transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {activeArticle.titles[lang]}
                            </h1>
                        </header>

                        {/* Article Body */}
                        <div className="space-y-8">
                            {isLoading ? (
                                <div className="flex items-center justify-center h-64">
                                    <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyber-accent mb-2"></div>
                                        <p>Loading content...</p>
                                    </div>
                                </div>
                            ) : activeContent ? (
                                <div
                                    className={`prose ${isDarkMode ? 'prose-invert' : ''} max-w-none transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                                    dangerouslySetInnerHTML={{ __html: activeContent }}
                                />
                            ) : (
                                <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Failed to load content</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
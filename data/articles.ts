
import { Article } from "../types";

// Import Chinese Docs
import * as FundamentalsZH from "./docs/zh/fundamentals";
import * as GuideZH from "./docs/zh/guide";
import * as EcosystemZH from "./docs/zh/ecosystem";

// Import English Docs
import * as FundamentalsEN from "./docs/en/fundamentals";
import * as GuideEN from "./docs/en/guide";
import * as EcosystemEN from "./docs/en/ecosystem";

export const ARTICLES: Article[] = [
    {
        id: "rag-fundamentals",
        titles: {
            zh: FundamentalsZH.title,
            en: FundamentalsEN.title
        },
        content: {
            zh: FundamentalsZH.content,
            en: FundamentalsEN.content
        }
    },
    {
        id: "usage-guide",
        titles: {
            zh: GuideZH.title,
            en: GuideEN.title
        },
        content: {
            zh: GuideZH.content,
            en: GuideEN.content
        }
    },
    {
        id: "ecosystem-tools",
        titles: {
            zh: EcosystemZH.title,
            en: EcosystemEN.title
        },
        content: {
            zh: EcosystemZH.content,
            en: EcosystemEN.content
        }
    }
];


import { ArticleSection } from "../../../types";

export const title = "App Usage Guide";
export const content: ArticleSection[] = [
    {
        type: "paragraph",
        content: "RAG Viz 3D is a pure client-side educational demonstration tool. It simulates the full lifecycle of RAG, helping developers intuitively understand the concept of vector space."
    },
    {
        type: "subtitle",
        content: "Feature Modules"
    },
    {
        type: "list",
        content: [
            "1. Ingestion (Upload): Supports uploading .txt or .md files. The system reads them into memory.",
            "2. Processing: Simulates the Embedding process using FNV-1a hashing to map text to 3D coordinates deterministically.",
            "3. 3D Space (Visualization): All knowledge chunks are presented in 3D space. Double-click to focus, drag to rotate.",
            "4. Retrieval (Search): Input keywords to generate a red Query Vector, which searches for the nearest green knowledge nodes based on Euclidean distance."
        ]
    },
    {
        type: "subtitle",
        content: "Tips"
    },
    {
        type: "paragraph",
        content: "On the results page, you can adjust the 'Similarity Threshold' slider on the right to filter out less relevant results. Clicking an item in the result list will auto-focus the camera on the corresponding 3D node."
    }
];

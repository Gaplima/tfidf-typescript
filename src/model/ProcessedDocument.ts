export interface ProcessedDocument {
    name: string;
    tokens: string[];
    tf: Map<string, number>;
}
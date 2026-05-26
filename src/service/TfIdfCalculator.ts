import { Document } from "../model/Document";

export class TfIdfCalculator {

    calculateTF(tokens: string[]): Map<string, number> {

        const tf = new Map<string, number>();

        for (const token of tokens) {
            tf.set(token, (tf.get(token) || 0) + 1);
        }

        const totalTokens = tokens.length;

        for (const [word, count] of tf.entries()) {
            tf.set(word, count / totalTokens);
        }

        return tf;
    }

    calculateIDF(documents: Document[]): Map<string, number> {

        const idf = new Map<string, number>();

        const totalDocuments = documents.length;

        const documentFrequency = new Map<string, number>();

        for (const doc of documents) {

            const uniqueWords = new Set(doc.tokens);

            for (const word of uniqueWords) {

                documentFrequency.set(
                    word,
                    (documentFrequency.get(word) || 0) + 1
                );
            }
        }

        for (const [word, frequency] of documentFrequency.entries()) {

            const value = Math.log(
                totalDocuments / frequency
            );

            idf.set(word, value);
        }

        return idf;
    }

    calculateTFIDF(
        tf: Map<string, number>,
        idf: Map<string, number>
    ): Map<string, number> {

        const tfidf = new Map<string, number>();

        for (const [word, tfValue] of tf.entries()) {

            const idfValue = idf.get(word) || 0;

            tfidf.set(
                word,
                tfValue * idfValue
            );
        }

        return tfidf;
    }

}
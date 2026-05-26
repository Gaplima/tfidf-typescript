import fs from "fs";
import path from "path";

import { Document } from "../model/Document";

export class FileLoader {

    loadDocuments(folderPath: string): Document[] {

        const files = fs.readdirSync(folderPath);

        const documents: Document[] = [];

        for (const file of files) {

            const fullPath = path.join(folderPath, file);

            const content = fs.readFileSync(fullPath, "utf-8");

            documents.push(
                new Document(file, content)
            );
        }

        return documents;
    }

}
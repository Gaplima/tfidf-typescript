import { FileLoader } from "./util/FileLoader";
import { Tokenizer } from "./service/Tokenizer";
import { TfIdfCalculator } from "./service/TfIdfCalculator";

const loader = new FileLoader();
const tokenizer = new Tokenizer();
const calculator = new TfIdfCalculator();


const documents = loader.loadDocuments("./docs");

for (const doc of documents) {
    doc.tokens = tokenizer.tokenize(doc.content);
}


const idf = calculator.calculateIDF(documents);

for (const doc of documents) {

    const tf = calculator.calculateTF(doc.tokens);

    const tfidf = calculator.calculateTFIDF(tf, idf);

    console.log(`\nDocumento: ${doc.name}`);

    for (const [word, score] of tfidf.entries()) {

        console.log(
            `${word}: ${score.toFixed(4)}`
        );
    }
}
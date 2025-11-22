import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const apiKey = process.env.GEMINI_API_KEY;
console.log('Testing Gemini API Key...');
console.log('API Key (first 20 chars):', apiKey?.substring(0, 20) + '...');

const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName) {
    console.log(`\nTesting model: ${modelName}...`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Hello, respond with OK.');
        const response = await result.response;
        console.log(`✅ SUCCESS with ${modelName}! Response: ${response.text()}`);
        return true;
    } catch (error) {
        console.log(`❌ FAILED with ${modelName}: ${error.message}`);
        return false;
    }
}

async function runTests() {
    const models = ['gemini-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'];
    let success = false;

    for (const model of models) {
        if (await testModel(model)) {
            success = true;
            break;
        }
    }

    if (!success) {
        console.log('\n❌ All models failed. Please check API key permissions and billing.');
    }
}

runTests();

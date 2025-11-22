import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load same .env as worker
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const apiKey = process.env.GEMINI_API_KEY;
console.log('Testing Gemini API Key...');
console.log('API Key (first 20 chars):', apiKey?.substring(0, 20) + '...');

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        const models = await genAI.listModels();
        console.log('\n✅ Available Gemini models:');
        models.forEach(m => console.log(`- ${m.name} (version: ${m.version})`));
    } catch (err) {
        console.error('❌ Error listing models:', err.message);
    }
}

listModels();

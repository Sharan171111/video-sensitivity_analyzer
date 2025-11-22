import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const apiKey = process.env.GEMINI_API_KEY;

console.log('Testing Gemini API Key...');
console.log('API Key (first 20 chars):', apiKey?.substring(0, 20) + '...');

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

async function testConnection() {
    try {
        const result = await model.generateContent('Say "Hello, API is working!" if you can read this.');
        const response = await result.response;
        const text = response.text();
        console.log('✅ SUCCESS! Gemini API is working!');
        console.log('Response:', text);
    } catch (error) {
        console.error('❌ ERROR:', error.message);
        if (error.message.includes('API_KEY_INVALID')) {
            console.log('\n⚠️  The API key appears to be invalid.');
            console.log('Please verify:');
            console.log('1. The API key is correct');
            console.log('2. The API is enabled in Google Cloud Console');
            console.log('3. There are no restrictions on the API key');
        }
    }
}

testConnection();

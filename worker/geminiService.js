import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

class GeminiService {
    constructor(apiKey) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }

    /**
     * Analyze video frames for sensitive content
     * @param {string[]} framePaths - Array of frame image paths
     * @returns {Promise<{classification: string, score: number, details: string}>}
     */
    async analyzeFrames(framePaths) {
        try {
            console.log(`Analyzing ${framePaths.length} frames with Gemini AI...`);

            // Prepare image parts for Gemini
            const imageParts = framePaths.map(framePath => {
                const imageData = fs.readFileSync(framePath);
                return {
                    inlineData: {
                        data: imageData.toString('base64'),
                        mimeType: 'image/jpeg'
                    }
                };
            });

            // Create prompt for content analysis
            const prompt = `Analyze these video frames for potentially sensitive, inappropriate, or harmful content. 

Look for:
- Violence, fighting, or aggressive behavior
- Adult or sexual content
- Graphic or disturbing imagery
- Weapons or dangerous activities
- Hate symbols or offensive content
- Any content that would be inappropriate for general audiences

Provide your analysis in the following JSON format:
{
  "isSafe": true/false,
  "sensitivityScore": 0-100 (0 = completely safe, 100 = highly sensitive),
  "concerns": ["list of specific concerns found"],
  "summary": "brief explanation of the analysis"
}

Be thorough but fair in your assessment.`;

            // Call Gemini API
            const result = await this.model.generateContent([prompt, ...imageParts]);
            const response = await result.response;
            const text = response.text();

            // Parse JSON response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Failed to parse Gemini response');
            }

            const analysis = JSON.parse(jsonMatch[0]);

            // Determine classification
            const classification = analysis.isSafe ? 'safe' : 'flagged';
            const score = analysis.sensitivityScore || 0;
            const details = `${analysis.summary}\n\nConcerns: ${analysis.concerns.join(', ') || 'None'}`;

            console.log(`Analysis complete: ${classification} (score: ${score})`);

            return {
                classification,
                score,
                details
            };
        } catch (error) {
            console.error('Gemini analysis error:', error);

            // Return safe classification on error to avoid blocking videos
            return {
                classification: 'safe',
                score: 0,
                details: `Analysis failed: ${error.message}. Defaulting to safe classification.`
            };
        }
    }

    /**
     * Quick test to verify API connection
     */
    async testConnection() {
        try {
            const result = await this.model.generateContent('Hello, respond with "OK" if you can read this.');
            const response = await result.response;
            console.log('✅ Gemini AI connection successful');
            return true;
        } catch (error) {
            console.error('❌ Gemini AI connection failed:', error.message);
            return false;
        }
    }
}

export default GeminiService;

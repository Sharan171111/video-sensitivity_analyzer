import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

// Define User Schema (simplified)
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    role: String,
    createdAt: Date
});

const User = mongoose.model('User', userSchema);

async function clearUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const result = await User.deleteMany({});
        console.log(`\n🗑️  Deleted ${result.deletedCount} users.`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
}

clearUsers();

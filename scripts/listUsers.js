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

async function listUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const users = await User.find({}, 'name email role createdAt');

        console.log('\n📋 Registered Users:');
        console.log('------------------');
        if (users.length === 0) {
            console.log('No users found.');
        } else {
            console.table(users.map(u => ({
                Name: u.name,
                Email: u.email,
                Role: u.role,
                Joined: u.createdAt ? u.createdAt.toISOString().split('T')[0] : 'N/A'
            })));
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
}

listUsers();

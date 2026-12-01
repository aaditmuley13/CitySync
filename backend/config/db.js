import mongoose from 'mongoose';
import dotenv from 'dotenv';


dotenv.config();

let memServer = null;

const connectDB = async () => {
    const configuredUri = process.env.MONGO_URI;

    if (configuredUri) {
        try {
            const conn = await mongoose.connect(configuredUri, { serverSelectionTimeoutMS: 5000 });
            console.log(`MongoDB Connected: ${conn.connection.host}`);
            return;
        } catch (error) {
            console.warn(`Configured MONGO_URI failed: ${error.message}`);
        }
    } else {
        try {
            const conn = await mongoose.connect('mongodb://127.0.0.1:27017/citysync', { serverSelectionTimeoutMS: 2000 });
            console.log(`MongoDB Connected locally: ${conn.connection.host}`);
            return;
        } catch {
            // Fall through to memory server
        }
    }

    try {
        console.log('Starting in-memory MongoDB server for local development...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memServer = await MongoMemoryServer.create();
        const memUri = memServer.getUri();
        const conn = await mongoose.connect(memUri);
        console.log(`MongoDB Connected (in-memory): ${conn.connection.host}`);
    } catch (fallbackError) {
        console.error(`Failed to start in-memory MongoDB: ${fallbackError.message}`);
        process.exit(1);
    }
};

export default connectDB;

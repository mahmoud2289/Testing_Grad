import mongoose from 'mongoose'

function isSrvDnsFailure(error) {
    const message = (error && error.message) ? error.message : '';
    return error?.code === 'ECONNREFUSED' && message.includes('querySrv');
}

async function connectWithUri(uri) {
    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
    });
}

async function dbConnect(){
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not set');
    }

    try {
        await connectWithUri(process.env.MONGO_URI);
        console.log('Atlas connection successful');
    } catch (error) {
        const fallbackUri = process.env.MONGO_URI_FALLBACK;

        if (isSrvDnsFailure(error) && fallbackUri) {
            console.warn('MongoDB SRV DNS lookup failed. Trying MONGO_URI_FALLBACK...');
            try {
                await connectWithUri(fallbackUri);
                console.log('MongoDB connected via fallback URI');
                return;
            } catch (fallbackError) {
                console.error('MongoDB fallback connection failed:', fallbackError.message);
                throw fallbackError;
            }
        }

        console.error('MongoDB connection failed:', error.message);
        throw error;
    }
}



export default dbConnect
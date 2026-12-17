
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-shop-erp-secret';
}

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryReplSet.create({
        replSet: {
            count: 1,
        },
    });

    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
        runtimeAdapters: {
            os: require('os'),
        },
    });
});

afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
        await mongoServer.stop();
    }
});

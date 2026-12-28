import { MongoMemoryServer } from 'mongodb-memory-server';

// One database process for the whole run; each test file uses its own database in it.
export default async () => {
  const mongo = await MongoMemoryServer.create({
    instance: { launchTimeout: 60_000 }, // The first launch of a new binary is slow.
  });
  process.env.TEST_MONGO_URI = mongo.getUri();
  return async () => {
    await mongo.stop();
  };
};

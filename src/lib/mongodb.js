import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

const client =
  globalForMongo.__wedplanMongoClient || new MongoClient(process.env.MONGODB_URI);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__wedplanMongoClient = client;
}

export { client };
export const db = client.db("wedplan");
export const usersCollection = db.collection("users");

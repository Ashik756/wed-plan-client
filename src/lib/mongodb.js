import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

const clientOptions = {
  maxPoolSize: 10,
  maxIdleTimeMS: 60_000,
  serverSelectionTimeoutMS: 8_000,
};

const globalForMongo = globalThis;

function isUsable(state) {
  if (!state) return false;
  if (!state.connected) return Boolean(state.connecting);
  const { client } = state;
  if (client.s?.hasBeenClosed || !client.topology) return false;
  return typeof client.topology.isConnected !== "function" || client.topology.isConnected();
}

function createState() {
  const client = new MongoClient(uri, clientOptions);
  const state = {
    client,
    db: client.db("wedplan"),
    connected: false,
    connecting: null,
  };

  state.connecting = client
    .connect()
    .then(() => {
      state.connected = true;
      return state;
    })
    .catch(async (error) => {
      // A failed connect leaves the client with a closed topology. Drop it so
      // the next request on this warm instance creates a fresh connection.
      if (globalForMongo.__wedplanMongoState === state) {
        globalForMongo.__wedplanMongoState = null;
      }
      await client.close().catch(() => {});
      throw error;
    });

  state.connecting.catch(() => {});

  return state;
}

function getState() {
  const cached = globalForMongo.__wedplanMongoState;
  if (isUsable(cached)) return cached;
  const state = createState();
  globalForMongo.__wedplanMongoState = state;
  return state;
}

export async function getMongoClient() {
  const state = getState();
  await state.connecting;
  return state.client;
}

export async function getDb() {
  const state = getState();
  await state.connecting;
  return state.db;
}

// Stable proxies let Better Auth keep its adapter reference while a warm
// serverless instance recovers with a fresh client after a failed connect.
function createLazyProxy(getTarget) {
  return new Proxy(
    {},
    {
      get(_target, property) {
        const target = getTarget();
        const value = target[property];
        return typeof value === "function" ? value.bind(target) : value;
      },
      has(_target, property) {
        return property in getTarget();
      },
    }
  );
}

export const client = createLazyProxy(() => getState().client);
export const db = createLazyProxy(() => getState().db);
export const usersCollection = createLazyProxy(() =>
  getState().db.collection("users")
);

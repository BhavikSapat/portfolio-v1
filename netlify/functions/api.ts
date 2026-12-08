import serverless from 'serverless-http';
import { connectLambda, getStore } from '@netlify/blobs';
import {
  createApiApp,
  loadSeedStoreFromDisk,
  normalizeStoreShape,
  type StoreAdapter,
  type StoreShape,
} from '../../src/server/createApiApp';

const BLOB_STORE_NAME = 'portfolio-comments';
const BLOB_KEY = 'comments-store';

function isLambdaBlobEvent(
  event: unknown
): event is { blobs: string; headers: Record<string, string> } {
  return (
    typeof event === 'object' &&
    event !== null &&
    'blobs' in event &&
    typeof (event as { blobs?: unknown }).blobs === 'string' &&
    (event as { blobs: string }).blobs.length > 0
  );
}

const blobStoreAdapter: StoreAdapter = {
  async loadStore(): Promise<StoreShape> {
    const store = getStore(BLOB_STORE_NAME);
    const existing = await store.get(BLOB_KEY, { type: 'json' });

    if (existing !== null && existing !== undefined) {
      return normalizeStoreShape(existing);
    }

    const seed = loadSeedStoreFromDisk();
    try {
      await store.setJSON(BLOB_KEY, seed, { onlyIfNew: true });
    } catch {
      try {
        const raced = await store.get(BLOB_KEY, { type: 'json' });
        if (raced !== null && raced !== undefined) {
          return normalizeStoreShape(raced);
        }
      } catch {
        // Fall through to returning seed data
      }
    }
    return seed;
  },

  async saveStore(nextStore: StoreShape): Promise<void> {
    const store = getStore(BLOB_STORE_NAME);
    await store.setJSON(BLOB_KEY, nextStore);
  },
};

const app = createApiApp({
  store: blobStoreAdapter,
  normalizeNetlifyPath: true,
});

const serverlessHandler = serverless(app);

export const handler = async (
  event: Record<string, unknown>,
  context: Record<string, unknown>
): Promise<unknown> => {
  if (isLambdaBlobEvent(event)) {
    connectLambda(event);
  }
  return serverlessHandler(event, context);
};

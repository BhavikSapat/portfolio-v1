import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import serverless from 'serverless-http';
import {
  createApiApp,
  loadSeedStoreFromDisk,
  normalizeNetlifyApiUrl,
  normalizeStoreShape,
  type StoreAdapter,
  type StoreShape,
} from './createApiApp';

function createMemoryAdapter(initial: StoreShape): {
  adapter: StoreAdapter;
  getState: () => StoreShape;
} {
  let state: StoreShape = structuredClone(initial);
  return {
    adapter: {
      async loadStore() {
        return structuredClone(state);
      },
      async saveStore(nextStore) {
        state = structuredClone(nextStore);
      },
    },
    getState: () => state,
  };
}

test('normalizeNetlifyApiUrl maps Netlify function paths and query strings cleanly', () => {
  assert.equal(normalizeNetlifyApiUrl('/.netlify/functions/api/comments'), '/api/comments');
  assert.equal(
    normalizeNetlifyApiUrl('/.netlify/functions/api/admin/comments/123/toggle?foo=bar'),
    '/api/admin/comments/123/toggle?foo=bar'
  );
  assert.equal(normalizeNetlifyApiUrl('/.netlify/functions/api'), '/api');
  assert.equal(normalizeNetlifyApiUrl('/api/comments'), '/api/comments');
  assert.equal(normalizeNetlifyApiUrl('/comments'), '/api/comments');
  assert.equal(normalizeNetlifyApiUrl('/admin/status'), '/api/admin/status');
});

test('normalizeStoreShape rejects invalid values and preserves valid store structure', () => {
  assert.deepEqual(normalizeStoreShape(null), { adminCredential: null, comments: [] });
  const seed = loadSeedStoreFromDisk();
  assert.equal(Array.isArray(seed.comments), true);
  assert.equal(seed.comments.length >= 3, true);
});

test('createApiApp serves public comments, admin claim, cold-start session continuity, and CRUD', async () => {
  const seed = loadSeedStoreFromDisk();
  const { adapter, getState } = createMemoryAdapter({
    adminCredential: null,
    comments: seed.comments,
  });

  const appInstanceA = createApiApp({ store: adapter, normalizeNetlifyPath: true });
  const server = await new Promise<http.Server>((resolve, reject) => {
    const s = appInstanceA.listen(0, '127.0.0.1', () => resolve(s));
    s.once('error', reject);
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Public comments
    const pubRes = await fetch(`${baseUrl}/api/comments`);
    assert.equal(pubRes.status, 200);
    const pubJson = (await pubRes.json()) as { comments: Array<{ id: string; enabled: boolean }> };
    assert.equal(pubJson.comments.length, seed.comments.filter((c) => c.enabled).length);

    // 2. Claim admin password
    const claimRes = await fetch(`${baseUrl}/api/admin/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-pass-123', confirmPassword: 'test-pass-123' }),
    });
    assert.equal(claimRes.status, 201);
    const claimJson = (await claimRes.json()) as { token: string; source: string };
    assert.equal(claimJson.source, 'claimed');
    assert.ok(claimJson.token);
    assert.ok(getState().sessionSecret);

    // 3. Cold-start simulation: fresh app instance with same store adapter accepts same token
    const appInstanceB = createApiApp({ store: adapter, normalizeNetlifyPath: true });
    const handlerB = serverless(appInstanceB);
    const statusEvent = {
      httpMethod: 'GET',
      path: '/.netlify/functions/api/admin/status',
      headers: {
        authorization: `Bearer ${claimJson.token}`,
      },
      queryStringParameters: {},
      body: null,
      isBase64Encoded: false,
    };
    const lambdaResp = (await handlerB(statusEvent, {})) as {
      statusCode: number;
      body: string;
    };
    assert.equal(lambdaResp.statusCode, 200);
    const parsedStatus = JSON.parse(lambdaResp.body) as {
      source: string;
      authenticated: boolean;
    };
    assert.equal(parsedStatus.source, 'claimed');
    assert.equal(parsedStatus.authenticated, true);

    // 4. Create comment through Netlify path via serverless-http
    const createEvent = {
      httpMethod: 'POST',
      path: '/.netlify/functions/api/admin/comments',
      headers: {
        authorization: `Bearer ${claimJson.token}`,
        'content-type': 'application/json',
      },
      queryStringParameters: {},
      body: JSON.stringify({
        name: 'Netlify Tester',
        message: 'Everything works smoothly on serverless.',
        emoji: '🚀',
        avatarCategory: 'male-developer',
        avatarId: 'man-dev',
        enabled: true,
      }),
      isBase64Encoded: false,
    };
    const createResp = (await handlerB(createEvent, {})) as {
      statusCode: number;
      body: string;
    };
    assert.equal(createResp.statusCode, 201);
    const createdBody = JSON.parse(createResp.body) as { comment: { name: string } };
    assert.equal(createdBody.comment.name, 'Netlify Tester');

    // 5. Verify public GET returns the newly created comment without exposing sessionSecret
    const pubRes2 = await fetch(`${baseUrl}/api/comments`);
    const pubJson2 = (await pubRes2.json()) as Record<string, unknown>;
    assert.equal('sessionSecret' in pubJson2, false);
    assert.equal(
      (pubJson2.comments as Array<{ name: string }>).some((c) => c.name === 'Netlify Tester'),
      true
    );
  } finally {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  }
});

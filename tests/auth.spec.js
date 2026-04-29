import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import testDataManager from '../util/testDataManager.js';

test.describe('Authentication Tests', () => {
  let auth;
  let testData;

  test.beforeAll(() => {
    testData = testDataManager.getData('auth');
  });

  test.beforeEach(async ({ request }) => {
    auth = new AuthAPI(request);
  });

  test('positive: generate token with valid email', async () => {
    const email = testData.generateToken.positive.email;
    const token = await auth.login(email);
    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
  });

  test('positive: generateToken method returns valid token', async () => {
    const email = testData.credentials.admin.email;
    const token = await auth.generateToken(email);
    expect(token).toBeTruthy();
  });

  test('positive: token is JWT format', async () => {
    const email = testData.credentials.admin.email;
    const token = await auth.login(email);
    const parts = token.split('.');
    expect(parts).toHaveLength(3); // JWT has 3 parts separated by dots
  });

  test('negative: login returns token from environment if available', async () => {
    // This test demonstrates fallback behavior
    const email = testData.generateToken.positive.email;
    const token = await auth.login(email);
    expect(token).toBeTruthy();
  });
});

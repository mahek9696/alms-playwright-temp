import { test, expect } from '@playwright/test';
import { AuthAPI } from '../pages/Auth.js';
import { CategoryAPI } from '../pages/Category.js';

test('create category positive', async ({ request }) => {
  const auth = new AuthAPI(request);
  const token = await auth.login(process.env.TEST_EMAIL || 'admin@example.com', process.env.TEST_PASS || 'Password123');
  const cat = new CategoryAPI(request, token);
  const payload = { name: `cat-${Date.now()}`, description: 'Automated test category' };
  const res = await cat.createCategory(payload);
  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body).toBeTruthy();
});

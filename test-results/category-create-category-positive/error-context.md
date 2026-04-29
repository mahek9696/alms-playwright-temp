# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: category.spec.js >> create category positive
- Location: tests\category.spec.js:5:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 201
Received: 401
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { AuthAPI } from '../pages/Auth.js';
  3  | import { CategoryAPI } from '../pages/Category.js';
  4  | 
  5  | test('create category positive', async ({ request }) => {
  6  |   const auth = new AuthAPI(request);
  7  |   const token = await auth.login(process.env.TEST_EMAIL || 'admin@example.com', process.env.TEST_PASS || 'Password123');
  8  |   const cat = new CategoryAPI(request, token);
  9  |   const payload = { name: `cat-${Date.now()}`, description: 'Automated test category' };
  10 |   const res = await cat.createCategory(payload);
> 11 |   expect(res.status()).toBe(201);
     |                        ^ Error: expect(received).toBe(expected) // Object.is equality
  12 |   const body = await res.json();
  13 |   expect(body).toBeTruthy();
  14 | });
  15 | 
```
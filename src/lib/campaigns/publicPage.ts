import { COMPANY_EMAIL, SITE_NAME } from '@/lib/site';

/** A small standalone page for people who arrive from an email. `body` must be safe HTML. */
export function publicPage(title: string, body: string, status = 200): Response {
  return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${title} | ${SITE_NAME}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 16px; box-sizing: border-box; background: #F6F3EC; color: #0B2E33; }
    main { text-align: center; padding: 40px 32px; background: #fff; border: 1px solid #e3ddd0; border-radius: 12px; max-width: 440px; }
    h1 { font-size: 22px; margin: 0 0 12px; }
    p { color: #4b5a59; font-size: 15px; line-height: 1.6; margin: 0 0 16px; }
    button { background: #0B2E33; color: #fff; border: 0; border-radius: 8px; padding: 14px 28px; font-size: 16px; cursor: pointer; }
    a { color: #0B2E33; }
  </style>
</head>
<body><main><h1>${title}</h1>${body}<p style="margin:20px 0 0;font-size:13px">Questions? Write to <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a></p></main></body>
</html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync } from 'node:fs'
import App from './App'

// Only a public DNS hostname may appear in the metadata. No build credentials go to the client.
const hostname = process.env.VERCEL_PROJECT_PRODUCTION_URL || ''
const validHost = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i
const origin = hostname.length <= 253 && validHost.test(hostname) ? 'https://' + hostname : ''
const page = readFileSync('dist/index.html', 'utf8')
  .replaceAll('"/garv.jpg"', '"' + origin + '/garv.jpg"')
  .replace('"url":"/"', '"url":"' + origin + '/"')
const html = renderToString(<App />)
if (!page.includes('<!--app-->')) throw new Error('Missing root slot for prerender')
writeFileSync(
  'dist/index.html',
  page.replace('<!--app-->', () => html),
)

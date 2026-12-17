import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareEnquiry, limits } from '../src/enquiry.js'
import { courses, contact } from '../src/data.js'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'

const example = {
  student: '  रिया O’Neil  ',
  phone: '+91 ' + '0'.repeat(10),
  area: 'Indore #1, A & B / 25% ? +',
  course: courses[0].name,
}
const makeData = (updates) => new URLSearchParams({ ...example, ...updates })
test('All course messages have one encoded parameter and the fixed destination', () => {
  assert.equal(courses.length, 10)
  for (const { name } of courses) {
    const { url } = prepareEnquiry(makeData({ course: name }))
    const u = new URL(url)
    assert.equal(u.origin + u.pathname, 'https://wa.me/919826288882')
    assert.deepEqual([...u.searchParams.keys()], ['text'])
    assert.equal(u.hash, '')
    assert.equal(
      u.searchParams.get('text'),
      [
        'Hello Garv Education Centre, I would like to enquire about admission.',
        '',
        'Student Name: ' + example.student.trim(),
        'Phone Number: ' + example.phone,
        'Address / Area: ' + example.area,
        'Course: ' + name,
      ].join('\n'),
    )
  }
})
test('Missing, duplicated, blank and overlong values are rejected', () => {
  for (const [field, max] of Object.entries(limits)) {
    const missing = makeData(),
      duplicate = makeData()
    missing.delete(field)
    duplicate.append(field, example[field])
    for (const data of [
      missing,
      duplicate,
      makeData({ [field]: '  ' }),
      makeData({ [field]: 'a'.repeat(max + 1) }),
    ]) {
      assert.equal(prepareEnquiry(data).field, field)
    }
  }
})
test('Reject malformed fields and forged courses before encoding', () => {
  for (const invalid of [
    { course: 'Not listed' },
    { student: '<b>Test</b>' },
    { student: '1234' },
    { area: 'line\nbreak' },
    { area: 'test\u202eArea' },
    { area: '<tag>' },
    { phone: '12345' },
    { phone: 'a'.repeat(10) },
  ]) {
    assert.equal(prepareEnquiry(makeData(invalid)).field, Object.keys(invalid)[0])
  }
  const broken = { getAll: (key) => [key === 'area' ? 'Area\ud800' : example[key]] }
  assert.equal(prepareEnquiry(broken).field, 'area')
})
test('External contacts are pinned to the expected services', () => {
  for (const [id, origin] of Object.entries({
    maps: 'https://www.google.com',
    embed: 'https://www.google.com',
    whatsapp: 'https://wa.me',
    instagram: 'https://www.instagram.com',
  })) {
    const u = new URL(contact[id])
    assert.equal(u.origin, origin)
    assert.equal(u.username + u.password, '')
  }
  assert.equal(contact.call, 'tel:+919826288882')
})
test('Production directory contains only the site payload', () => {
  const allowed = new Set([
    'index.html',
    'boot.js',
    'boot.mp4',
    'garv.jpg',
    'desktop.webp',
    'silk.webp',
    'favicon.png',
    'logo.webp',
    'THIRD-PARTY.txt',
  ])
  for (const path of readdirSync('dist', { recursive: true })) {
    const file = 'dist/' + path
    const stat = lstatSync(file)
    const url = path.replaceAll('\\', '/')
    if (stat.isDirectory()) {
      assert.equal(url, 'assets')
      continue
    }
    assert(stat.isFile())
    assert(
      allowed.delete(url) ||
        /^assets\/(?:index-[\w-]+\.(?:css|js)|scene-[\w-]+\.js|(?:instrument-serif|inter|inter-tight)-latin-[\w-]+\.woff2)$/.test(
          url,
        ),
      url,
    )
    if (/\.(html|css|js)$/.test(path)) {
      const content = readFileSync(file, 'utf8')
      assert.doesNotMatch(
        content,
        /sourceMappingURL|\beval\s*\(|\bnew Function\s*\(|console\.(?:debug|log)\s*\(/,
      )
    }
  }
  assert.equal(allowed.size, 0)
})
test('Static HTML supports the CSP, disables native form fallback and isolates new tabs', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  assert.doesNotMatch(html, /<script(?![^>]*(?:src="\/|type="application\/ld\+json"))| style="| on\w+="/i)
  assert.match(html, /<fieldset disabled=""/)
  assert.match(html, /<form[^>]*method="post"/i)
  for (const [tag] of html.matchAll(/<a\s[^>]+>/g)) {
    if (tag.includes('target="_blank"')) {
      assert(tag.includes('rel="noopener noreferrer"'))
      assert(tag.includes('href="https://'))
    }
  }
})

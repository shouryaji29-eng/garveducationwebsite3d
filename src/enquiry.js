import { contact, courses } from './data.js'

export const limits = Object.freeze({ student: 90, phone: 18, area: 250, course: 64 })
const courseNames = new Set(courses.map(({ name }) => name))
const phonePattern = /^(?:\+?91 ?)?(?:[0-9] ?){9}[0-9]$/
// Single-line text. Preserve Hindi vowel marks and joiners but reject bidi overrides,
// line and field separators, unpaired surrogates, markup and invisible control characters.
const forbidden = /[<>\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u
const validName = /^[\p{L}\p{M}\p{Zs}\u200c\u200d.'’&-]+$/u

export function prepareEnquiry(data) {
  const values = {}
  for (const [field, max] of Object.entries(limits)) {
    const entries = data.getAll(field)
    const raw = entries[0]
    if (entries.length !== 1 || typeof raw !== 'string' || raw.length > max || forbidden.test(raw)) {
      return { field, error: 'Use one line of plain text, up to ' + max + ' characters.' }
    }
    values[field] = raw.trim().normalize('NFC')
    if (!values[field] || values[field].length > max) return { field, error: 'Please check this field.' }
  }
  const { student, phone, area, course } = values
  if (!validName.test(student) || !/\p{L}/u.test(student)) {
    return { field: 'student', error: 'Enter your name using letters, spaces or common name punctuation.' }
  }
  if (!phonePattern.test(phone))
    return { field: 'phone', error: 'Enter a 10-digit number, optionally starting with +91.' }
  if (!/[\p{L}\p{N}]/u.test(area)) return { field: 'area', error: 'Enter your address or area.' }
  if (!courseNames.has(course)) return { field: 'course', error: 'Select a listed course.' }
  const text = [
    'Hello Garv Education Centre, I would like to enquire about admission.',
    '',
    'Student Name: ' + student,
    'Phone Number: ' + phone,
    'Address / Area: ' + area,
    'Course: ' + course,
  ].join('\n')
  return { url: contact.whatsapp + '?text=' + encodeURIComponent(text) }
}

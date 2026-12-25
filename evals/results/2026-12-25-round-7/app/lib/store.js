import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data.json');

export const book = JSON.parse(fs.readFileSync(FILE, 'utf8'));

// Goes up with every save, so an open page can tell that something changed.
export const saves = { count: 0 };

// Written to a second file first, so a power cut never leaves half a book.
export function save() {
  saves.count += 1;
  const text = JSON.stringify(book, null, 1);
  fs.writeFileSync(`${FILE}.new`, text);
  for (let tries = 0; ; tries += 1) {
    try {
      fs.renameSync(`${FILE}.new`, FILE);
      return;
    } catch (err) {
      if (tries >= 20) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
}

const two = (n) => String(n).padStart(2, '0');

export function today() {
  if (book.settings.practiceDay) return book.settings.practiceDay;
  const d = new Date();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function now() {
  const d = new Date();
  return `${today()}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

export function nextId(kind) {
  const n = book.next[kind];
  book.next[kind] = n + 1;
  return n;
}

export class Refused extends Error {
  constructor(status, message, more = {}) {
    super(message);
    this.status = status;
    this.more = more;
  }
}

export function find(list, id, what) {
  const found = book[list].find((x) => x.id === id);
  if (!found) throw new Refused(404, `There is no ${what} ${id} in the book.`);
  return found;
}

export function sameVersion(thing, version, what) {
  if (thing.version !== version) {
    throw new Refused(409, `Somebody else changed this ${what} while you had it open.`, { changed: true });
  }
}

export const clean = (text, most = 200) => String(text ?? '').trim().slice(0, most);

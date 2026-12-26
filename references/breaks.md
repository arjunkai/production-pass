# What goes wrong

From faults found in working apps whose own tests passed. Do them by hand; choose those that fit the app.

**Twice, and in two windows**
- Press everything twice, fast. What stands under the pointer after the first press? A button whose words change in place does both.
- The same form in two windows: change one field in each, save both. Each save keeps the other's change or says it cannot. Type in one while the other saves: the typing stays.
- Start something on a row (edit, drag, open its menu), then add, remove and reorder rows elsewhere. It stays with its own row, or says the row has gone.
- Stop something, or answer a question about it, just as it ends by itself.

**Losing work**
- Leave with something unsaved by every way out: a link, Back, reload, Escape, closing. Then "Save" in that question with a wrong value in the form: it stays, and shows the error.
- After saving, reload and leave: it does not ask again, and what was saved is shown.
- Choose, change your mind, change it back: the words typed are still there, and nothing of the first choice is left open.
- Undo, then look everywhere the thing appeared: lists, counts, totals.
- Something that cannot be undone asks first, names what is lost, and its buttons say which way is which ("Cancel the booking", "Keep it").
- A selection that a filter or another page now hides is not acted on in silence.

**What people type**
- 3,5 and 3.5; a minus; letters in a number box; an impossible date; a far too large number; nothing. What is shown is what was typed, or a sentence says why not.
- The smallest, the largest and an odd value of every setting.
- A very long line in every field: save, open again, count what was kept. Names people really use: brackets, accents, an apostrophe, emoji, spaces at the end.
- Enter in every field, the optional ones too: nothing final happens by it. Text left in a folded part is not sent unseen.

**Results that no longer fit**
- After a result, an estimate or a preview is shown, change every input it was made from, one at a time: it is made again, or marked old.
- Take away a warning's cause: it clears. Dismiss it with the cause still there: it says so, or comes back.
- A figure and the rows under it: do they add up, also after a filter? Is missing shown as missing and not as zero?

**Things outside the app**
- Each service, slow (30 s), refusing (429, 503), cut off, empty, nonsense, far too long. Is it said once, with what to do? Is finished work that partly failed marked so?
- Once it is back: does the missed work run, or is there a button for it?
- Stop the app's own server for 2 s and for 30 s on each page. The last good figures stay, with their age. A failure never reads as "No data".
- A file open in another program, a full disk, a folder that has moved.
- Signed out half way, not allowed, gone: the work stays, and there is a way on.
- A new version arrives while the page is open: it is never blank.

**States nobody designed**
- Empty, first run, one item, 1,000 items, half done, stopped, the last day of the month.
- Watch what runs by itself (a job, a live list, an upload) from its first second to its last, in a new account with the least in it. What is there already doesn't shift or vanish. (Case: a side list jumped five times in 14 seconds. Two checks had looked at the page, but not from the start.)
- Text at 200% and by keyboard alone.
- Choices the page made for its reader (a default, a recommendation, an order): are they the best for this person?

**On a phone, or where the signal drops**
- Offline: open it, do things, close it, open it again. What is waiting to be sent, and what if the server then refuses it?
- Lose only the answer, not the request: is it saved once?
- Tap fast on a slow link and read the number at every tap. It never goes back.
- Change the list while one item is open: the item under the thumb stays.

What moves while a page loads: `node scripts/load-scan.mjs <url>`. It is the one script that mostly found real faults (11 of 14 lines). Several others were tried and taken out.

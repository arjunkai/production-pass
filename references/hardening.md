# Hardening: what a working app does when things go wrong

What to do to an app before its users do it: something drastic, slow, repeated, odd or by mistake.
**All of it is done by hand:** the scripts that once tried parts of it tested nothing on a real app,
while written checks like these led to about 71 of the 125 faults its later testers brought.
Each check is a rule, the case that shows it, and the fix.

Sources: NN/g, "Confirmation Dialogs Can Prevent User Errors (If Not Overused)" and "Error-Message
Guidelines"; Apple HIG, Alerts; GitHub Primer, ConfirmationDialog; Atlassian Design System, modal
dialog (danger); Material 3, dialogs; OWASP, CSRF prevention cheat sheet; the Impeccable family's
`harden` skill (overflow, i18n, error states, edge cases, first run, validation, resilience; read again on 2026-12-22
for 13b, 13c, 16a and 16b).
On forms: Baymard Institute, "Inline form validation"; Wroblewski, "Inline Validation in Web
Forms" (A List Apart, 2009); GOV.UK Design System, the validation pattern and the error summary;
WCAG 2.2, 1.3.5, 3.3.1, 3.3.3, 3.3.7 and 3.3.8; the forms rules of ui-ux-pro-max. On odd text:
the worst-case values in gstack's QA skill; MDN, `Intl`; W3C Internationalization.

## 1. Actions that lose something

1. **Ask before an action that loses work and cannot be undone.**
   Case: "Clear call history" deleted thousands of records on one click.
   Fix: a modal dialog. The title is a question naming what is lost ("Clear the call history?"),
   one line says what happens and what stays, the safe choice is named ("Keep the history"), has
   the focus and takes Escape; the action button names the action in the danger style, never "OK"
   or "Yes" (Apple HIG alerts; Primer ConfirmationDialog; Atlassian danger modal; Material 3).
2. **Prefer undo where it can exist; confirm only where it can't.** NN/g: a confirmation on every
   routine step trains people to click through it. Archive, hide, move and status changes get an
   "Undo" in a toast (Gmail's pattern); deletes, key removals, stopping long jobs and clearing
   history get a dialog.
3. **List every lossy action in the app before fixing one.** Search the code for clear, delete,
   remove, reset, wipe, stop, cancel, fire, discard; decide confirm, undo or neither for each, and
   write the list in the pass record.
4. **Stopping a long job is lossy.** A run that took hours and can't resume is confirmed, and the
   dialog says what is kept ("what it measured so far is kept").
5. **Unsaved work is asked about on leaving**: "Save your changes?" with Save, Discard changes and
   Keep editing (focused), and the browser's own prompt on closing the window.

**5c. One choice at a time.** Open a form, choose one thing, then another: nothing of the first stays open, and a box that asks for a reason names
its action. (Case: a reason box left over from "Reject" rejected something that had just been approved.)

**5f. A changed mind keeps the words.** On everything that asked for a reason, change the choice, then change it back: the reason that was typed is
still there. (Case: choosing the other option deleted it.)

**5g. "Save your changes?" with a wrong value in the form.** Put one in, leave, press Save. The person stays, the error is in view and has the focus.
It never closes, saves nothing and says nothing. (Case: the wrong field was off the screen.) And that Save does no more than the form's own button would: it
does not start or lock what the button refuses.

**5d. Undo reaches everywhere.** Undo, then look at every place the thing appeared: lists, counts, totals, badges, pictures.

**5e. Saved means saved.** After saving, leave the page: it does not ask to save again. Reload, touch nothing, leave: the same. (Case:
a saved setting showed as empty after a reload, and answering "Save" to the question wiped it.)

**5b. Cancelling is a decision, so its buttons say which way is which.** "Cancel" beside "OK" on "Cancel your booking?" can be
read both ways. Name both: "Cancel the booking" and "Keep it". The dialog says what is lost, what is kept, any charge or
refund, and when it takes effect. Afterwards the page shows the new state where the old one was, not only in a message that
fades. The bigger and more permanent the loss, the more it asks: undo for one item, a dialog for a set, typing the name
for a whole project or account (GitHub's pattern).

**5a. A selection the user cannot see is not acted on in silence.** Select rows, then change page, sort and filter. Either
the selection clears, or the bar says how many are out of view and can show them. The confirmation names the items
(the first three, then a count). "Select all" says whether it means this page or every result. (Case: two rows
selected on page 1 could be deleted from page 2, where nothing was ticked and the dialog did not name them.)

## 2. Doing it twice, doing it slowly

6. **A button that starts something can't start it twice.** Disable it or mark it busy
   (`aria-busy`) from the press until the answer, and make the server action idempotent where it
   can be (a once-per-item mark).
7. **A slow action shows it is working, and the kind of cue follows how long it takes** (NN/g,
   "Response Times: The 3 Important Limits": 0.1 s feels instant, 1 s keeps the flow, 10 s is the
   end of attention; NN/g, "Progress Indicators Make a Slow System Less Insufferable"; Material 3
   and Carbon loading guidance):
   - under 0.1 s: nothing;
   - 0.1 to 1 s: the control that started it shows it is busy (`aria-busy`, pressed look) and takes
     no second press;
   - 1 to 10 s: a small spinner inside or beside that control and a word for what is happening
     ("Estimating…"), never a page-wide overlay for one control's work;
   - over 10 s: real progress (a determinate bar, or the step and its count: "step 3 of 12") and a
     way to stop it;
   - a page or panel loading its first content: a skeleton of what is coming, not a blank or a lone
     spinner (NN/g, "Skeleton Screens 101").
   Case: a "Show estimate" button took seconds and showed nothing, so it was pressed again and
   again. Fix: the button turns busy with a spinner and "Estimating…" and ignores presses until the
   answer is in. When the answer arrives it replaces the empty state in place.
**7a. The same form in two windows.** Change one field in each and save both. Each save keeps the other's change, or says it cannot.
(Case: saving one field put back three old ones.) Then type in one and save in the other: the typing is still there. (Case: the form was
built again from its saved value, and what was being typed vanished.)

**7b. The second press of a double press lands somewhere.** Look at what stands under the pointer after the first. A button whose words change in
place ("Clear all" becomes "Reset") does both, and in a dialog the second press goes through to what is behind it. The new button rests for
half a second, or stands elsewhere. "Show" and "Hide" in one place is fine.

**7c. The list changes under a half-made choice.** Start something on a row (drag it, edit it, open its menu), then add, remove and reorder rows from another
window. What was started stays with its own row, or says that the row has gone. (Case: a half-made order became the next one in the
list without a word.)

**7d. A list that grows at its top holds still.** Rows never move under a still pointer: "Show 2 new" waits above them, in space kept for it.

**7e. Two things that take turns.** Stop something just as it ends by itself, or answer a question about a thing that has just finished. The question closes and
says what happened. (Case: it stayed open, and the answer did nothing.)

**7f. A result belongs to its inputs.** After a result, an estimate or a preview is shown, change every input it was made from, one at a time: it is made again, or
cleared. (Case: an estimate still named what had been unticked since.)

**7g. A warning goes when its cause goes, and only then.** Take the cause away: the warning clears. Clear it by its button with the cause still there: it says so, or
comes back. (Case: "Open again" opened something that the next check closed.)

8. **A disabled control is solid and quiet, never dashed or faded past reading**, and the reason it
   is disabled is next to it in words, or the control stays enabled and explains on press.
**8a. For every new refusal, name the honest person it stops, and their way out.** A disabled button, a "not allowed", a stricter check: who meets it without doing
anything wrong, and what do they press next? (Case: results before the start date were refused, and whoever had really started early could neither log one nor move the date.)

**8b. Every choice offered leads somewhere the page can show.** Pick each one in a list, and one that will be refused is marked before the press. (Case: someone moved to a
place that this view hides, and was gone from every page.)

9. **Save is disabled until something changed** (Vercel, GitHub settings), and enabled the moment
   it does.

## 3. Input and secrets

10. **Every field refuses what would break it, with a sentence that says how to fix it**: length,
    characters, range; a pasted value with spaces or line breaks.
    **Type the wrong thing into every number and date field:** letters, a minus sign, a plus sign, a
    comma, a decimal with a point and with a comma, an impossible date, a number far too large, nothing at all.
    **Then a very long line in every field: save it, open it again, and count what was kept.** Case: 300
    letters became 80 with no message. **What a field shows is what was typed, or a sentence says why not.** A person who types 3.5 or 3,5 hours
    means three and a half: read both. If only whole numbers will do, keep what they typed and say "Use whole hours, such as 3". Never
    drop the point and save 35. Case: in a budgeting app, letters
    typed into an amount set it to 0.00 without a word, and an impossible date became today's. The old
    value stays until the new one is valid.
11. **A secret is write-only.** A key, token or password is typed in a masked field with Show,
    never sent back to the page (only its last four characters), never logged, never put in an
    event or a transcript, and stored where the app already keeps such things. An endpoint that
    takes one checks Host, Origin and Sec-Fetch-Site, wants JSON and a header of the app's own
    (OWASP CSRF; the Ollama and MCP Inspector CVEs).
12. **Examples in empty fields are general**, never the builder's own data: every user sees them.

## 4. States nobody designed

13. **Empty, first run, loading, error, offline, long content, 200% zoom**: open each surface in
    each (app-standards.md, section 5). An error says what happened and what to do; an empty state
    says what will fill it.
**13a. A failed refresh is not an empty result.** Load the page, then break the next refresh. The last good figures stay,
with their age and "Couldn't update". Stop the server for 2 s and for 30 s, on every page: the short stop is quiet, the long one says what is lost. A failure never reads as "No data", and missing data never takes a warning colour.

**13b. The answers a server gives besides yes.** Not signed in any more: the work stays, and after signing in the person is back where
they were. Not allowed: the page says so and who can change it, instead of a control that fails when pressed. Too many
requests: when to try again. Gone: what happened to it, and a way on. Force each one.

**13c. A thousand of them.** Fill the longest list with 1,000 rows and the longest menu with 50 options: it still scrolls smoothly,
can be searched or filtered, and says how many there are.

**13d. Every outside service, slow, failing, empty and rude.** Breaking the network is not enough: what answers can also be late, cut
off, empty, far too long or nonsense, above all when an AI model wrote it. Put a stand-in in front of each service, or catch its
requests, and give each kind for a few minutes while you use the app: a 30-second wait; 429, 502, 503 and a dropped line; an empty
answer; half an answer; 5,000 characters where a sentence was expected. Look for:
- raw error text or field names on the page, and the same failure line after line instead of once with a count;
- finished work that hides how much of it failed;
- a wait with no reason and no way to stop;
- **once the service is back: does the missed work run again? If not, is there a button for it where its absence shows?**

**13e. Some of several sources answered.** The result names the ones that gave nothing.

**13f. An app that hands one text to an AI to judge another.** Test its filter both ways. Give the same hidden instruction plainly, in
invisible characters, in look-alike letters, spaced out, with digits for letters, in base64, in another language and as an official
notice; then ten ordinary sentences that share its words. Write both counts: caught, and wrongly caught. (Only for apps of this kind.)

**13g. A rule that protects something lists what it lets through.** For any filter, allow list or permission: name what may pass and refuse the rest. A list of
what is not allowed is never complete. (Case: one was got round three times, once by each review.)

**13h. A new version arrives while the page is open.** For an app that serves its own built files: open it, build it again, then press something and reload. The old
page keeps working or asks for a reload. It is never blank. Do this before every release. (Case: a blank page and no message.)

**13i. A heavy page, hidden and brought back.** For a 3D view, a video or a very long list: how much memory does a hidden window keep, and how long until it answers again? Give
back what is large and quick to make again. Open it once with no graphics card too.

14. **Long and odd text**: a 120-character name; an email or address with no break points;
    emoji, including joined ones (a family, a flag) and letters with their accent typed as a
    second character; right-to-left text (Arabic, Hebrew) mixed with numbers; CJK; numbers in
    another locale's format (1.234,5) and, in a translated app, other languages' plurals.
    Nothing overflows, nothing is cut mid-word without an ellipsis and a way to read the whole,
    and initials or avatars built from a name do not split a character. The usual fixes are
    `min-width: 0` on flex and grid children, `overflow-wrap: anywhere` for long tokens (not
    `word-break: break-all`), logical margins (`margin-inline-start`) and `Intl` for numbers,
    dates and plurals.
15. **A change the app makes by itself is said once** (it fell back to a lighter view, a limit
    stopped something), with a way to close it and a way back. **For each notice that stands on every page,** ask
    what is lost without it, and which one page it belongs to.
    **Reload and go Back in the middle of every flow**, and right after finishing it. A half-filled form
    comes back, a placed order still shows, and nothing invites the person to do it twice.
16. **A failure of one part never blanks the page**: a boundary round each independent part, and
    the rest keeps working.

**16a. Room for other languages.** In an app that is or will be translated, add a third to every label (German often needs it):
no fixed-width buttons, nothing cut. Skip this on a site in one language.

**16b. A drag that is interrupted lets go.** Mid-drag: put a second finger down, scroll across it, release outside it, switch windows. The
next press works without a reload.

## 5. Forms

17. **Check a field when the user is done with it, not while they type.** An empty field is not
    an error when it gets focus; a field is checked when the user leaves it after typing, or on
    submit; its error goes as soon as the value is right. Errors shown before the user has
    finished make forms slower and are the commonest complaint about inline checks (Baymard;
    Wroblewski 2009).
18. **An error keeps what was typed and says where it is.** Nothing typed is cleared. With more
    than one error, a summary at the top lists each one as a link to its field and takes the
    focus (GOV.UK error summary); each field's error sits beside it and is tied to it
    (`aria-describedby`) [WCAG 3.3.1, 3.3.3].
19. **Accept what people type and paste.** Spaces and dashes in a card or phone number, a pasted
    value with a trailing space, the browser's autofill (`autocomplete` set) [WCAG 1.3.5], and
    paste in every field, passwords and codes included [WCAG 3.3.8]. A form's submit button is
    not disabled before anything is tried: pressed, it says what is missing. (Save on a settings
    page, item 9, is different: until something changes there is nothing to send.)
**19a. Enter does not send what the person did not mean to send.** In a form that locks or spends something, press Enter in every field. In
an optional field it does nothing final. (Case: Enter in an optional field locked a record for good.)

**19b. Nothing half-typed is sent unseen.** Text left in a folded part opens the fold, and is named beside the button that will send it.

20. **Don't ask twice.** What the user already gave in the same flow is filled in or offered
    [WCAG 3.3.7], and help (contact, docs) sits in the same place on every page [WCAG 3.2.6].

## 6. On a phone, or away from the desk

For anything used where the signal comes and goes. Put a small stand-in between the page and its server that can go slow, drop the
line, or do the thing and lose the answer: without one, none of this shows.

21. **Open it, cut the connection, close it, open it again.** Does its main job still work? Does it say what is waiting to be sent?
22. **Do things offline, then make the server refuse each one** (it ended, was deleted, was changed elsewhere). Is it said on the
    screen, with what was refused and why, also when the person is on another tab? (Case: answers counted offline were thrown away
    without a word, because the thing they were for had ended.)
23. **Make the link slow (0.3 to 4 seconds) and tap fast.** Read the number at every tap, not only at the end: it never stands still
    and never goes back.
24. **Lose only the answer, not the request.** Is the thing saved once? Can it still be undone?
25. **Change the same thing on another device while this one is offline.** The older change must not win. A phone's clock can be
    wrong, so what it last saw is a better judge than the time.
26. **Change the list while one item is open.** The item and its buttons must not move, or turn into another item under the thumb.
27. **Paste a text longer than the field allows, and count what was kept.** `maxlength` cuts it without a word.
28. **Double the letter size** and look at badges, tabs and anything of a fixed width.

What a browser at phone size cannot tell: the keyboard over the buttons, the page opened from the home screen, a phone that slept.
Say that these need a real one.

## 7. Recording it

Add a "Hardening" column to the ledger's surface rows: the lossy actions found and what each got
(confirm, undo, neither and why), and the states tried by hand.

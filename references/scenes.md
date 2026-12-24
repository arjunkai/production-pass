# Maps, 3D views and drawings with parts to press

Load this only when the page has one. These checks came from a real pass and keep their numbers from lessons.md.
The two that matter most are in method.md, section 9: say what can be pressed before anyone points at it, and draw
highlights that follow the thing they mark.

## Finish the list: seven steps, in order

A list of what was looked at is worth little if nothing makes anyone finish it. (Case: an honest one stood for two days with 4 of 22 kinds never looked
at and 7 half looked at. Finishing it found ten faults in things people see every day.)

1. **Take the list from the drawing code, not from memory.** Every kind it can draw, with the ones that only appear at a high level, or while work is running.
2. **Ask for the hook at the start.** `scene-scan.mjs` needs `window.sceneCheck` (kinds, states, a way to aim the camera; described at the top of the script), in a
   development build only. Without one the scene cannot be pictured: say so in the first message, not in the report.
3. **Make the rare things appear.** The hook stands one of every kind up on a copy of the data, and holds a job half way, so that what only shows during work can be seen.
4. **Take the pictures, at the screen density people have:** `node scripts/scene-scan.mjs <url> --out <folder> --size 1920x1000 --scale 2`. One sheet for each kind, close and far, every
   state side by side; the home view in each state. **It makes pictures to look at and judges nothing:** its own flags found nothing on a real app and are gone, while looking at the
   sheets found a board that was black at night. It starts Chrome with the graphics card (`--use-angle=d3d11` on Windows); a browser you start yourself needs the flag too, or a run takes
   many minutes. Look also from the view people open on: can what is meant to be read be read from there? Most faults show side by side and in no single picture: snow on some roofs and not on others, boards black in lit
   rooms, a building with lit windows and dark rooms.
5. **Look at every sheet, and write one line for each kind: what you saw, or "not looked at".** A picture is not a look. **The pass is not finished while one is,**
   unless it says why. At the closest zoom look also at what is beside the thing: a corner past its kerb, a paler patch of road, a trophy that reads as a golf tee.
6. **Judge motion by its numbers, with no picture taken meanwhile:** `--motion 8`. A screenshot can hold the page up for half a second, and the stall reads as a fault in the motion.
7. **Measure a frame before and after:** `--cost`, the same view, a few minutes apart, nothing else running. A difference inside the spread is not a change.

## The lessons

28. **A moving token follows the same path engine as its other view, or none.**
    Case: on a flat map view, moving markers looped at odd speeds and cut straight through blocks
    to their destination, while the 3D view of the same place had a tested movement engine.
    Fix: run the same simulation in both views and change only how it is drawn; keep tokens on
    the street, in a lane, coloured by where they are going.

30. **Overlays take the light of what they float over.**
    Case: dark labels and a dark card sat on a sunlit 3D scene because they followed the rest of
    the app's dark theme.
    Fix: the labels and cards over a scene follow the scene's day or night, whatever the page's
    theme.

37. **A state painted over a whole thing reads as a missing texture.**
    Case: in a 3D scene, winter turned whole trees, lawns and roofs white, and the scene looked
    uncoloured.
    Fix: the state lies on the thing and the thing shows at its edge (snow on the crown, inside the
    lawn's and the roof's edge), with soft rims, never torn ones.

38. **A highlight is a crisp line of constant width, in two tones.**
    Case: a selection glow drawn at half size and blurred was fuzzy, vanished on pale ground and
    smeared across what stood in front.
    Fix: a line 2 to 3 px wide at full resolution with a dark hairline outside it (one of the two
    always has contrast, WCAG C40), drawn fainter where the thing is hidden (Blender uses 0.35).

40. **Judge motion from a recording's numbers, not from stills.**
    Case: small vehicles moving through a scene looked fine in screenshots and dropped off a ramp
    in two frames.
    Fix: record positions frame by frame and read them for jumps of speed, heading and height;
    slow the thing where the ground changes, and tip it to the slope.

42. **A fixed view frames what the user came for, not the whole canvas.**
    Case: a map fitted the whole canvas, so the seven things that mattered were 30 px squares whose
    names could not fit, and one lost its name.
    Fix: frame the things with a margin, cap how close it goes, put every name on its thing (two
    lines before a second format), and shade the rim so floating controls stand off it.

46. **A pointer lands on the thing it names, whichever way the thing is turned.**
    Case: in a 3D scene, the stem under a figure's name label stood beside the figure in every
    building that faced another way: its offset was worked out along the scene's axis, not the
    object's own.
    Fix: one tested function says where the thing is, and the pointer, the highlight and the
    drawing all use it. Check a pointer, callout or connector on things at every orientation and
    at both ends of the zoom, not on the one the screenshot happened to show.

47. **One kind of light for one kind of thing.**
    Case: one building's doorway threw a soft pool of light on the ground and had a glow laid on
    its sign, while every other door was a plain lit pane; it read as fog, and as a different
    engine.
    Fix: the same treatment for the same kind of source across the scene. An effect that only
    one object has is taken out before another is added.

48. **A highlight follows the thing's own shape.**
    Case: the halo round a small figure was drawn from a capsule stood over it, and read as a
    pill, a shape nothing else in the scene had.
    Fix: read the outline from the geometry that is drawn; keep it visible, fainter, through
    what stands in front, so a thing hidden by another can still be found. Try removing a
    highlight before keeping it, and say what it is still needed for.

50. **A state of the scene reaches everything it should.**
    Case: at night a 3D scene's lobbies and windows were lit and every office floor was dark, so
    people sat working in the dark.
    Fix: when a scene changes state (night, rain, a season, an outage), list every kind of thing
    in it and check each one in that state; the ones nobody designed for it are the finding.

51. **Two surfaces at one height flicker when the view moves; a still picture hides it.**
    Case: a roof's colour was relaid as a flat field a hair above the roof, which was exactly the
    height the snow layer lay at; every roof tore into streaks as the camera moved, and the still
    taken just after the change looked fine in summer.
    Fix: before placing a flat thing, read the heights the existing layers already sit at and
    keep a clear step
    between layers; after touching a shared surface, look at it in every state that lays
    something on it (a season, a selection, a badge) and while the view is moving.

54. **Keep a ledger of the things in a scene, not only of pages.**
    Case: a pass over a 3D scene's models fixed what it happened to look at; the owner had to ask
    for "a list of the models you've checked and the models you haven't" to know what was left.
    Fix: for a scene, a canvas or a component library, list every kind of object once, with the
    date it was last looked at closely, the states it was seen in (day, night, each season,
    selected) and what is open; say "not looked at" in plain words where that is the truth. For a scene, scene-scan.mjs writes that list.

55. **A shadow with no clear source reads as dirt; thin things cast none.**
    Case: on a building site a scaffold's thin rail threw a dark band with torn edges across the
    block inside the cage. The shadow was real, but a caster that thin is below what the scene's
    shadows can draw cleanly, and nobody looking at the block could tell what the band was.
    Fix: rods, rails, cables and wires are lit and shaded but cast no shadow (engines offer this
    per object: Unity's Cast Shadows, Unreal's Cast Shadow); whatever hangs from them casts none
    either, so no shadow is left lying with nothing holding it. Check every thin thing in a scene
    at the closest zoom, by day and by night, for what it throws onto its neighbours.

**Drawings, added 2026-12-22.** Case: a drawing of an open PC had eight parts to press among heatsinks, ports, fans and
screws drawn just as brightly, so people pressed the decoration. The outline round the case was drawn 4 px outside it,
so three sides were cut off by the picture's edge and the fourth ran through its feet; another cut through the bracket
of the part it marked.
Fix: one thin outline at rest on every part that can be pressed, dashed where a part is missing; everything else dimmed;
all outlines in one layer on top, each on its own part's edge.

---
name: reanim
description: Create, edit, compile, decompile or preview PvZ animations (.reanim and .reanim.compiled) and their sprites with the scripts in art/tools. Use for new plant art, effect animations, animation timing changes, or a "missing resource ... .reanim.compiled" error.
---

# Reanimations

The game loads only `Debug/compiled/reanim/<Name>.reanim.compiled`. The `.reanim` XML beside it is for editing and is ignored
at runtime. If the compiled file is missing, the game shows "missing resource" and exits.

Everything below needs only Node, no packages. Run it from the repository root.

## Compile and decompile

```bash
node art/tools/reanim.js decompile Debug/compiled/reanim/PeaShooterSingle.reanim.compiled <out.reanim>
node art/tools/reanim.js compile   Debug/compiled/reanim/CoconutPult.reanim Debug/compiled/reanim/CoconutPult.reanim.compiled
```

- To change an existing animation, **decompile the compiled file first** and edit that. The XML in the repository can be out of date:
  `DeflectorNut.reanim`, `PlanternNut.reanim` and `PlasmaPea.reanim` do not match their compiled versions, and compiling them as they
  are would break or change those animations.
- Only the numbers that change are stored. A field missing from a `<t>` keeps its value from the frame before.
- Every track must have the same number of frames.

## Which script builds what

| Art | Built by |
|---|---|
| BambooSprout, Belladonna, ButterMine, CoconutPult, CompostShroom, EspressoBush, FlashZombie, GarlicPult, GustGourd, HealingAloe, HealingShroom, LuckyClover, VoltShroom | `node art/<Name>/build.js`: sprites, XML and compiled file, effects included |
| DeflectorNut, PlanternNut, PuffPult | `art/<Name>/*.ps1` (older, from an image) |
| anything else | no source; decompile and edit |

If a plant has a build script, change the script and run it again. Edits to its output are lost on the next run.
Running a script overwrites the PNGs in `Debug/reanim/`, so check `git status` for unsaved work there first.

## New plant art

Copy the closest `art/<Name>/build.js`. It uses `art/tools/plantkit.js`; `art/tools/pult.js` adds the motion of the original
Melon-pult (for catapults) and leaves.

1. `kit.part(id, x, y, w, h, svg)`: one sprite as SVG. All parts share the coordinates of the 80x80 lawn tile, y pointing down.
2. `await kit.renderParts()`: writes `Debug/reanim/<Name>_<id>.png` using headless Edge. If it warns that a part "touches its edge", the
   sprite is cut off, so enlarge its box.
3. `kit.write(fps, [[anim, frames], ...], [[track, fn], ...])`: writes the XML and the compiled file. Tracks draw in list order, back to front.

Names the game looks for:

- `anim_idle`: required.
- `anim_shooting`: attack. The release frame has to match `mShootingCounter` and the projectile origin in `Plant.cpp`.
- `anim_blink`: closed eyes, played on top. `anim_face`: the track that the blink follows, so use it for the head or body.
- `anim_sleep`: mushrooms only.
- Effects need only `anim_idle`. Their origin (0, 0) is the point where the effect is spawned.

Match the original art: dark outline (`INK`), painted shading (`soft`), light from the top left.

## Images

A part called `coconut` of `CoconutPult` becomes `IMAGE_REANIM_COCONUTPULT_COCONUT`, loaded from `Debug/reanim/CoconutPult_coconut.png`.
It needs no `resources.xml` entry unless C++ code draws it as well (see the `add-plant` skill).

## Preview

Always look at the result before calling it finished. This draws frames the way the game does and takes about 20 seconds,
so put several frames in one image. Write previews to the scratchpad, not to the repository.

```bash
node -e '
const {draw,scene,screenshot}=require("./art/tools/plantkit");
const frames=[["anim_idle",0],["anim_shooting",8],["anim_shooting",13],["anim_shooting",16]];
const html=frames.map(([a,f],i)=>draw("CoconutPult",a,f,40+i*130,50)).join("");
screenshot(scene(560,150,2,html),1120,300,process.argv[1]);' <scratchpad>/preview.png
```

`scene(width, height, zoom, html)` is followed by the image size, which is width and height times the zoom.
Check the idle loop, the frames around the release, and for mushrooms the sleep. Compare the size with an original plant in the same image.

## Hook it up in the game

`REANIM_X` in `ConstEnums.h` and a row in `gLawnReanimationArray` (`Sexy.TodLib/Reanimator.cpp`), both in the same order. Then preload it
in `Plant::PreloadPlantResources`. A changed `.reanim.compiled` needs no rebuild, only a restart of the game.

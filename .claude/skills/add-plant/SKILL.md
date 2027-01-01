---
name: add-plant
description: Checklist for adding a new plant to this PvZ mod, or for changing how an existing plant is wired in (seed packet, almanac text, projectile, award level, animation, sound). Use whenever a new SeedType, a new projectile or a new bonus/special plant is needed.
---

# Add a plant

There is no plant class to subclass. A plant is one row in `gPlantDefs` plus `mSeedType ==` checks spread over many
functions. The usual bug is a missed check, so work from a similar existing plant.

## 1. Settle the design

Needed before coding: behaviour, sun cost, recharge, damage, night plant or not, and how the player gets it.
Ask only for what the request leaves open. There are two kinds: **normal plants** (green packet, one per adventure level) and
**special plants** (red packet, awarded on top). They differ in where the enum value goes and in the award table, see section 3.

## 2. Pick a sibling and list its checks

Choose the existing plant that behaves most like the new one, then list everything it touches:

```bash
grep -rnE 'SEED_COCONUTPULT\b|REANIM_COCONUTPULT\b' --include=*.cpp --include=*.h Lawn Sexy.TodLib *.cpp *.h
```

| New plant is a... | Sibling |
|---|---|
| catapult | `SEED_COCONUTPULT`, `SEED_GARLICPULT` (two kinds of throw) |
| straight shooter | `SEED_PLASMAPEA` |
| short-range fighter without a projectile, both directions, with a second mode | `SEED_BAMBOOSPROUT` (`StartBambooPoke`, `UpdateBambooSprout`) |
| plant that zombies can't eat | `SEED_BAMBOOSPROUT` (`Zombie::CanTargetPlant`, which also has to protect the pot or lily pad below) |
| mushroom | `SEED_VOLTSHROOM` (attacks without a projectile), `SEED_LUMINOUSSHROOM` (instant use), `SEED_HEALINGSHROOM` (instant use with its own animation, acts on all plants) |
| mine | `SEED_BUTTERMINE` |
| support plant acting on neighbours | `SEED_HEALINGALOE`, `SEED_ESPRESSOBUSH` |
| nut | `SEED_DEFLECTORNUT`, `SEED_PLANTERNNUT` |
| plant that moves zombies | `SEED_GUSTGOURD` |
| plant that reacts to dying zombies | `SEED_COMPOSTSHROOM` (`Zombie::TryCompost`) |
| lasting effect on a zombie | `SEED_BELLADONNA` (`Zombie::ApplyPoison`, `UpdatePoison`) |
| single use, affects the seed packets | `SEED_LUCKYCLOVER` |

Go through **every** hit and decide whether the new plant needs it too. Commit `985c53e` is a complete example
(three plants, one with its own sound): `git show 985c53e -- '*.cpp' '*.h' Debug/properties`.

## 3. Always required

1. **`ConstEnums.h`, `SeedType`**: a special plant goes directly before `NUM_SEED_TYPES`, because special plants are awarded in enum order.
   A normal plant goes right after the last normal plant, `LAST_ADVENTURE_SEED` (`GameConstants.h`); update that constant. This shifts the
   numbers of all later plants, so Zen Garden pots in existing profiles change their plant (the owner accepts that), and levels in progress
   no longer fit: raise `SAVE_FILE_VERSION`.
2. **`ConstEnums.h`, `ReanimationType`**: add `REANIM_X` directly before `NUM_REANIMS`, one per animation, effects included.
3. **`Lawn/Plant.cpp`, `gPlantDefs`**: add the row at the same position as in the enum. Columns: seed, `nullptr`, reanim,
   packet index (unused), sun cost, recharge in ticks, subclass, launch rate in ticks, string name.
   - Recharge values in use: 750, 1500, 3000, 5000. The almanac shows them as short, medium, long, very long.
   - `SUBCLASS_SHOOTER` gets `UpdateShooter()`, which finds targets and fires at the launch rate.
4. **`Sexy.TodLib/Reanimator.cpp`, `gLawnReanimationArray`**: one row per `REANIM_X`, in enum order.
5. **`LawnApp.cpp`, `SPECIAL_SEED_LEVELS`** (special plants): add the level that awards it. A `static_assert` fails if the count
   does not match. Entry N belongs to the Nth special plant. Avoid levels already listed and those that drop a note
   (9, 19, 29, 39, 59) and the final level 60. x-3, x-6 and x-8 are taken in every area, so another plant needs a new spot.
   **Normal plants**: up to level 48 the plant follows from the level number. Later ones need an entry in `LATE_PLANT_LEVELS`, in enum order.
   Still free: 53, 56, 58. Those levels drop a money bag until then.
6. **`Debug/properties/LawnStrings.txt`**: `[X]`, `[X_TOOLTIP]`, `[X_DESCRIPTION_HEADER]`, `[X_DESCRIPTION]`, where X is the string
   name from `gPlantDefs`. Copy the format of `[COCONUT_PULT]`. A missing entry shows as `<Missing X>` in the game.
   The description must match the real numbers, and it ends with a humorous `{FLAVOR}` text.
7. **`Lawn/Plant.cpp`, `Plant::PreloadPlantResources`**: load every extra animation (projectile effects, bursts).
   The chain is `else if`, so a mushroom with its own branch must also load `REANIM_SLEEPING` there.
8. **`Lawn/SeedPacket.cpp`, `DrawSeedPacket`**: scale and offset of the plant on its packet. The default rarely fits custom art.
9. **Animation**: use the `reanim` skill.

## 4. Depending on the plant

**Every plant with its own behaviour (`Lawn/Plant.cpp`)**
- `PlantInitialize`: starting state, health, animation speed.
- `UpdateAbilities`: calls the plant's own `UpdateX()`. Declare new methods in `Lawn/Plant.h`.
- `DrawShadow`: shadow position. `CalcRenderOrder`: only if it must draw above or below its neighbours.

**Shooter**
- `FindTargetAndFire`: starts `anim_shooting` and sets `mShootingCounter`. The shot leaves when the counter reaches 1, so use
  about `release frame / animation rate * 100` ticks plus a few (Coconut-pult: frame 12 at 20 fps, counter 62).
- `Fire`: projectile type, throw sound, and origin. Set the origin to where the item is on the release frame.
- `GetPlantAttackRect`: only if the range is not "the whole lane ahead".
- `GetDamageRangeFlags`: which zombies it can hit (flying, underwater and so on).

**Catapult**: also the lob branch in `Fire`, the catapult branch in `UpdateShooting`, `return 13` in `GetDamageRangeFlags`, and
`mCatapultsUsed` in `Board::AddPlant` (achievement).

**New projectile**
- `ConstEnums.h`, `ProjectileType`: the numbers are explicit, so raise `NUM_PROJECTILES` as well.
- `Lawn/Projectile.cpp`: `gProjectileDefinition` (enum order, damage), then follow the sibling projectile through
  `ProjectileInitialize`, `DoImpact`, `Draw` and `DrawShadow`.
- Compare against `GetBaseType()`, not `mProjectileType`, so mini versions behave the same. Only add a pair to
  `gMiniProjectilePairs` if a mini version should exist.
- Its image needs registering, see "New image used from C++" below.

**Mushroom**: `Plant::IsNocturnal`, an `anim_sleep` animation, and the position of the "Zzz" in `SetSleeping`.

**Mine or instant plant**: `DoSpecial`, `Squish`, `Zombie::CanTargetPlant`, `Zombie::EatPlant`,
`Projectile::FindCollisionTargetPlant`, `Board::CanPlantAt`, `Board::MouseDownWithPlant`.

**Water plant**: `Plant::IsAquatic`. **Upgrade planted on another plant**: `Plant::IsUpgrade` and `Board::CanPlantAt`.

**Art that is larger than its tile or has hidden parts**: `Lawn/System/ReanimationLawn.cpp`, `GetPlantImageSize` (otherwise the packet
image is cut off) and `DrawReanimatorFrame` (hide tracks that should not show on the packet).

**Too pale when copied by the Imitater** (regular plants only, special plants can't be copied): the plant lists in `Plant::DrawSeedType`, `Plant::ImitaterMorph` and `SeedPacketDrawSeed` (`Lawn/SeedPacket.cpp`).

**Sits wrong in the almanac**: `AlmanacDialog::SetupPlant`.

**Tints a zombie** (`Zombie::DrawReanim`): use the same color for `aColorOverride` and `aExtraAdditiveColor`. Without 3D acceleration the
additive color replaces the other one, so a dark one turns the zombie black.

## 5. New image or sound used from C++

Images used only inside an animation need none of this. An image drawn from code (such as a projectile) needs all of these:

1. `Debug/properties/resources.xml`: `<Image id="COCONUTPULT_COCONUT" path="CoconutPult_coconut" />` next to the other reanim images.
2. `Resources.h`: the `extern Image*` and the `_ID` enum entry.
3. `Resources.cpp`: four places. The definition, `GetImageThrow` in `ExtractLoadingImagesResources`, `gResources[]`, and `GetStringIdById`.
   **`gResources[]` and the `_ID` enum must have the same order.**

A sound needs the same with `SOUND_X` and `ExtractLoadingSoundsResources`, a file in `Debug/sounds/`, plus
`FOLEY_X` before `NUM_FOLEY` in `Sexy.TodLib/TodFoley.h` and a row in `gLawnFoleyParamArray` in `TodFoley.cpp`.
`grep -rn VOLT_ZAP --include=*.cpp --include=*.h --include=*.xml Lawn Sexy.TodLib Resources.* Debug/properties` shows a full example.

## 6. Check

1. Build with the command in `CLAUDE.md`.
2. Repeat the grep from section 2 for the sibling and the new plant, and compare the two lists.
3. If you added a member variable to a game object, follow the save game rule in `CLAUDE.md`.
4. Say plainly what was only compiled and what was seen working in the game. Worth checking in the game: seed packet, almanac page,
   planting, idle and blink, attack timing, being eaten, on a flower pot and a lily pad, Imitater copy, and the award screen.

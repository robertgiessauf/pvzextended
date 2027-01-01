# PvZ Quality of the Lawn: mod

A Plants vs. Zombies 1 mod, built on a C++ decompile of the original game (PopCap SexyAppFramework, 32-bit Windows, DirectX 7/8).
Everything is compiled into one executable; plants, zombies and levels are defined in code, not in data files.

## Build and run

PowerShell, from the repository root:

```powershell
& 'C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\MSBuild.exe' PlantsVsZombies.sln -t:Build -p:Configuration=Debug -p:Platform=x86 -nologo -v:quiet -clp:ErrorsOnly
```

- No output means success. Nothing changed: about 5 s. Full build: about 3 min. `ConstEnums.h`, `GameConstants.h`, `LawnApp.h` and
  `Resources.h` are included almost everywhere, so changing them rebuilds most of the project; run that in the background.
- The result is `Debug/LawnProject.exe`. If linking fails because the file is in use, the game is still running: ask the user to close it.
- The project file is `SexyAppFramework/SexyAppBase.vcxproj`. A new `.cpp` file must be added there.
- Run the game from the `Debug/` folder (all assets are there) with `-tod`, which turns on the cheat keys in Debug builds.
  The keys are listed in `PopcapTools/DecompDebugKeys.txt`. Useful: `0` adds 100 sun, `8` allows free planting, `l` opens the level cheat.
- There are no automated tests. A successful build only proves that it compiles, so say what has not been tried in the game.

## Where things are

| Path | Contents |
|---|---|
| `ConstEnums.h` | All enums: `SeedType`, `ZombieType`, `ProjectileType`, `ReanimationType`, `GameMode` |
| `GameConstants.h` | Global numbers: level counts, award levels, timings |
| `LawnApp.cpp` | App state, which plants are unlocked, award levels, bonus level rules |
| `Lawn/Plant.cpp` | `gPlantDefs` and all plant behaviour |
| `Lawn/Zombie.cpp` | `gZombieDefs` and all zombie behaviour |
| `Lawn/Projectile.cpp` | `gProjectileDefinition`, movement, impact, mini projectiles |
| `Lawn/Board.cpp` | The lawn: planting rules, waves, input, cheat keys |
| `Lawn/Challenge.cpp` | Zombies and wave counts per level, minigames, conveyor belts |
| `Lawn/CutScene.cpp` | Level intro and preloading of resources |
| `Lawn/SeedPacket.cpp`, `Lawn/Widget/` | Seed packets; menus, almanac, seed chooser, award screen, shop |
| `Lawn/System/` | Profiles, save games, music, cached plant images (`ReanimationLawn.cpp`) |
| `Sexy.TodLib/` | Engine: animations (`Reanimator`), particles, sounds (`TodFoley`), file loading (`Definition`) |
| `Debug/properties/` | `LawnStrings.txt` (all text), `resources.xml` (images and sounds) |
| `Debug/reanim/`, `Debug/compiled/reanim/` | Animation sprites; compiled animations |
| `art/` | Scripts that draw the new sprites and build their animations |

`Plant.cpp`, `Zombie.cpp` and `Board.cpp` are 6,000 to 11,000 lines long. Search for a function and read that part, not the whole file.

## What the mod changes

- **Adventure has six areas of ten levels** (`FINAL_LEVEL` is 60). 6-1 to 6-10 are on the night roof. Background is in
  `docs/adventure-ten-level-pack.md`, but its list of rewards per level is out of date; the code is right.
- **Special plants**: everything from `FIRST_SPECIAL_SEED` to the end of `SeedType`. They are awarded on top of the normal plant, in enum
  order, after the levels in `SPECIAL_SEED_LEVELS` (`LawnApp.cpp`), and have a red seed packet.
- **Fire and Ice Upgrade** (`SEED_FIREPEA`, `SEED_SNOWPEA`) are won in the two bonus levels (`GAMEMODE_BONUS_*`) and planted on other plants
  to turn them into fire or ice versions.
- **Glove**: awarded after 1-6 instead of a plant; moves a plant to another square.
- **New zombies**: ghosts, exploding newspaper zombies, a sprinter that dashes (Flash Zombie) and more zombies with plant heads.
- **Mini projectiles**: smaller, weaker versions of most projectiles (`gMiniProjectilePairs`).

Many original plants and zombies have been changed as well. Do not assume the values or behaviour of the original game; read the code.

## Rules that prevent bugs

- **Tables indexed by an enum must have the same order as the enum**: `gPlantDefs`, `gZombieDefs`, `gProjectileDefinition`,
  `gLawnReanimationArray`, `gLawnFoleyParamArray`, and `gResources[]` with the `_ID` enum in `Resources.h`.
- **Add new enum values at the end, just before `NUM_...`.** Profiles and save games store the raw numbers. Exception: normal plants go right
  after `LAST_ADVENTURE_SEED`, see the `add-plant` skill.
- **Save games are raw memory dumps.** After adding, removing or reordering member variables in `Board`, `Plant`, `Zombie`, `Projectile`, `Coin`,
  `GridItem`, `LawnMower`, `SeedBank`, `CursorObject`, `Challenge` or `Music`, raise `SAVE_FILE_VERSION` in `Lawn/System/SaveGame.cpp`. Otherwise a level saved
  by an older build loads as garbage. Raising it discards saved levels in progress, not profiles, so tell the user.
- **Behaviour is spread over `mSeedType ==` and `mZombieType ==` checks.** Before adding or changing a type, search for a similar one and
  go through every place that mentions it.
- **Animations load only from `.reanim.compiled`.** Editing a `.reanim` file alone has no effect. Use the `reanim` skill.
- **Load what you use**: animations used during a level belong in `Plant::PreloadPlantResources` or `Zombie::PreloadZombieResources`.
- **Time is counted in ticks, 100 per second.** Animation speed is in frames per second.
- **Text goes in `LawnStrings.txt`**, not in code. When a value changes, update the almanac text that mentions it.
- `Debug/compiled/reanim/PvZ-Quality-of-the-Lawn-Decompile/` is an old copy of the source, ignored by git. Never edit it, and leave it out of
  searches: the Grep tool skips it, a plain `grep -r .` does not.

## Style

- Follow the surrounding code: `mMember`, `theParameter`, `aLocal`, `gGlobal`, and full enum names such as `SeedType::SEED_PEASHOOTER`.
- Comment only what the code does not show, such as why a value or an exception exists.
- Put shared or tunable numbers in `GameConstants.h` with a short comment.

## Skills

- `add-plant`: checklist for a new plant, projectile, image or sound.
- `reanim`: create, edit, compile and preview animations.

If you run into a new trap that is not listed here, suggest adding a line. Keep this file short; details belong in a skill.

#pragma once

#include <wtypes.h>
#include "ConstEnums.h"
constexpr const double PI = 3.141592653589793;

const int			BOARD_WIDTH = 800;
const int			BOARD_HEIGHT = 600;
const int			WIDE_BOARD_WIDTH = 800;
const int			BOARD_OFFSET = 220;
const int			BOARD_EDGE = -100;
const int			BOARD_IMAGE_WIDTH_OFFSET = 1180;
const int           BOARD_ICE_START = 800;
const int           LAWN_XMIN = 40;
const int           LAWN_YMIN = 80;
const int           HIGH_GROUND_HEIGHT = 30;

const int           SEEDBANK_MAX = 10;
const int           SEED_BANK_OFFSET_X = 0;
const int           SEED_BANK_OFFSET_X_END = 10;
const int           SEED_CHOOSER_OFFSET_Y = 516;
const int           SEED_PACKET_WIDTH = 50;
const int           SEED_PACKET_HEIGHT = 70;
const int           IMITATER_DIALOG_WIDTH = 500;
const int           IMITATER_DIALOG_HEIGHT = 600;

const int			ADVENTURE_AREAS = 6;
const int			LEVELS_PER_AREA = 10;
const int           NUM_LEVELS = ADVENTURE_AREAS * LEVELS_PER_AREA;
const int			FINAL_LEVEL = NUM_LEVELS;
// Every level up to 5-8 (Melon-pult) awards a normal plant or an item. After that only the levels in
// LATE_PLANT_LEVELS (LawnApp.cpp) award a normal plant, the others drop a money bag.
const int           LAST_GAPLESS_REWARD_LEVEL = 48;
// The normal plants come first in SeedType, up to this one, in the order in which they are awarded.
const SeedType      LAST_ADVENTURE_SEED = SeedType::SEED_LUCKYCLOVER;
// 1-6 awards the glove instead of a plant. The glove moves a plant to another square
// and then needs GLOVE_COOLDOWN ticks (100 per second) before it can be used again.
const int           GLOVE_AWARD_LEVEL = 6;
const int           GLOVE_COOLDOWN = 1500;
// Special plants run from here to the end of SeedType. They are awarded in that order,
// on top of the normal plant, after the levels listed in LawnApp.cpp.
const SeedType      FIRST_SPECIAL_SEED = SeedType::SEED_MINI_PEASHOOTER;
// How long (ticks, 100 per second) a Luminous-shroom leaves ghost zombies exposed.
const int           LUMINOUS_SHROOM_EXPOSE_TIME = 1000;
// Zombies this close to a Torchwood-head zombie (pixels, own and adjacent lanes) cannot be chilled or frozen.
// Those that arrive cold are thawed, checked once every interval (ticks).
const int           TORCHWOOD_HEAD_WARM_RADIUS = 100;
const int           TORCHWOOD_HEAD_THAW_INTERVAL = 50;
// A Ghost Wizard turns zombies that die this close to it (pixels, own and adjacent lanes) into ghosts,
// at most once every cooldown (ticks) and up to a number of ghosts at the same time.
const int           GHOST_WIZARD_RAISE_RADIUS = 240;
const int           GHOST_WIZARD_RAISE_COOLDOWN = 500;
const int           GHOST_WIZARD_MAX_GHOSTS = 3;
// A Flash Zombie dashes ahead some time (ticks) after its last dash: how far (pixels, a square is 80 wide), and how fast
// (pixels per tick, its normal run is about 0.33). It drops a piece of its blur every few pixels.
const int           FLASH_ZOMBIE_INTERVAL_MIN = 200;
const int           FLASH_ZOMBIE_INTERVAL_MAX = 400;
const float         FLASH_ZOMBIE_DASH_DISTANCE = 160.0f;
const float         FLASH_ZOMBIE_DASH_SPEED = 8.0f;
const float         FLASH_ZOMBIE_TRAIL_SPACING = 16.0f;
// How long (ticks) a mushroom takes to wake up from a Coffee Bean, and next to an Espresso Bush.
const int           COFFEE_BEAN_WAKE_UP_TIME = 100;
const int           ESPRESSO_WAKE_UP_TIME = 1000;
// A Gust Gourd blows at most once every interval (ticks) and reaches a number of squares ahead. A zombie that was
// blown back ignores every other gust for the same interval, so that several gourds cannot hold it back forever.
const int           GUST_INTERVAL = 1000;
const int           GUST_RANGE_SQUARES = 3;
// How far a gust pushes (pixels, a square is 80 wide), and how long the push takes (ticks).
const float         GUST_PUSH_DISTANCE = 80.0f;
const float         GUST_PUSH_DISTANCE_GARGANTUAR = 40.0f;
const int           GUST_PUSH_TIME = 50;
// A Belladonna berry poisons a zombie for some time (ticks). The poison takes health off its body once every interval
// (ticks), past any helmet and shield. Another berry starts the time again, it does not add to the damage.
const int           POISON_TIME = 600;
const int           POISON_DAMAGE = 5;
const int           POISON_DAMAGE_INTERVAL = 50;
// A Compost-shroom turns zombies that die this close to it (squares, in every direction) into sun.
const int           COMPOST_RANGE_SQUARES = 2;
// The Bamboo Sprout's spear: damage per poke, and how far from its square a zombie can be, in pixels.
// 70 is just enough for a zombie that eats a Wall-nut on the next square.
const int           BAMBOO_POKE_DAMAGE = 40;
const int           BAMBOO_POKE_REACH = 70;
// Level 6-5, where holes open in the roof for good: one every few waves, up to a maximum. The first few stay in the front
// half of the roof, and the columns left of ROOF_HOLE_MIN_COLUMN are always safe.
const int           CRUMBLING_ROOF_LEVEL = 55;
const int           ROOF_HOLE_WAVE_INTERVAL = 2;
const int           ROOF_HOLE_MAX = 10;
const int           ROOF_HOLE_FRONT_COUNT = 4;
const int           ROOF_HOLE_FRONT_MIN_COLUMN = 4;
const int           ROOF_HOLE_MIN_COLUMN = 2;
const int           ROOF_HOLE_MAX_COLUMN = 7;
// How far ahead of its middle a zombie looks for a hole to walk around, and how much of the square's edge still carries
// it (pixels, a square is 80 wide). A zombie falls faster every tick, and is gone once it has fallen ROOF_HOLE_DEPTH.
const float         ROOF_HOLE_LOOK_AHEAD = 60.0f;
const float         ROOF_HOLE_EDGE = 12.0f;
const float         ROOF_HOLE_FALL_GRAVITY = 0.05f;
const float         ROOF_HOLE_DEPTH = 130.0f;
const int           FLAG_RAISE_TIME = 100;
const int           LAST_STAND_FLAGS = 5;
const int           ZOMBIE_COUNTDOWN_FIRST_WAVE = 1800;
const int           ZOMBIE_COUNTDOWN = 2500;
const int           ZOMBIE_COUNTDOWN_RANGE = 600;
const int           ZOMBIE_COUNTDOWN_BEFORE_FLAG = 4500;
const int           ZOMBIE_COUNTDOWN_BEFORE_REPICK = 5499;
const int           ZOMBIE_COUNTDOWN_MIN = 400;
const int           FOG_BLOW_RETURN_TIME = 2000;
const int           SUN_COUNTDOWN = 425;
const int           SUN_COUNTDOWN_RANGE = 275;
const int           SUN_COUNTDOWN_MAX = 950;
const int           SURVIVAL_NORMAL_FLAGS = 5;
const int           SURVIVAL_HARD_FLAGS = 10;

const int           STORESCREEN_ITEMOFFSET_1_X = 422;
const int           STORESCREEN_ITEMOFFSET_1_Y = 206;
const int           STORESCREEN_ITEMOFFSET_2_X = 372;
const int           STORESCREEN_ITEMOFFSET_2_Y = 310;
const int           STORESCREEN_ITEMSIZE = 74;
const int           STORESCREEN_COINBANK_X = 650;
const int           STORESCREEN_COINBANK_Y = 559;
const int           STORESCREEN_PAGESTRING_X = 470;
const int           STORESCREEN_PAGESTRING_Y = 500;


////////////////////////////////////////////////////////////
///						QOTL VARIABLES					 ///
////////////////////////////////////////////////////////////

const bool			HAS_QUICKPLAY = true;
const bool			HAS_ACHIEVEMENTS = true;
const bool			HAS_PAGE_SELECTOR = true;
const bool			HAS_FAST_FOWARD_BUTTON = true;
const bool			HAS_CUSTOM_CURSOR = false;

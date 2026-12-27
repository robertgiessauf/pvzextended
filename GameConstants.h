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
// The last normal plant (Melon-pult) is awarded after 5-8; later levels drop a money bag.
// Update this whenever plants move into or out of the normal adventure order.
const int           LAST_ADVENTURE_PLANT_REWARD_LEVEL = 48;
// 1-6 awards the glove instead of a plant. The glove moves a plant to another square
// and then needs GLOVE_COOLDOWN ticks (100 per second) before it can be used again.
const int           GLOVE_AWARD_LEVEL = 6;
const int           GLOVE_COOLDOWN = 1500;
// Special plants run from here to the end of SeedType. They are awarded in that order,
// on top of the normal plant, after the levels listed in LawnApp.cpp.
const SeedType      FIRST_SPECIAL_SEED = SeedType::SEED_MINI_PEASHOOTER;
// How long (ticks, 100 per second) a Luminous-shroom leaves ghost zombies exposed.
const int           LUMINOUS_SHROOM_EXPOSE_TIME = 1000;
// How long (ticks) a mushroom takes to wake up from a Coffee Bean, and next to an Espresso Bush.
const int           COFFEE_BEAN_WAKE_UP_TIME = 100;
const int           ESPRESSO_WAKE_UP_TIME = 1000;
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

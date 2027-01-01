#include "Board.h"
#include "Plant.h"
#include "Zombie.h"
#include "Cutscene.h"
#include "Projectile.h"
#include "../LawnApp.h"
#include "../Resources.h"
#include "../GameConstants.h"
#include "../Sexy.TodLib/TodFoley.h"
#include "../Sexy.TodLib/TodDebug.h"
#include "../Sexy.TodLib/TodParticle.h"
#include "../Sexy.TodLib/Reanimator.h"
#include "../Sexy.TodLib/Attachment.h"

ProjectileDefinition gProjectileDefinition[] = {  
	{ ProjectileType::PROJECTILE_PEA,           0,  20  },
	{ ProjectileType::PROJECTILE_SNOWPEA,       0,  20  },
	{ ProjectileType::PROJECTILE_CABBAGE,       0,  40  },
	{ ProjectileType::PROJECTILE_MELON,         0,  80  },
	{ ProjectileType::PROJECTILE_PUFF,          0,  20  },
	{ ProjectileType::PROJECTILE_WINTERMELON,   0,  80  },
	{ ProjectileType::PROJECTILE_FIREBALL,      0,  40  },
	{ ProjectileType::PROJECTILE_STAR,          0,  20  },
	{ ProjectileType::PROJECTILE_SPIKE,         0,  20  },
	{ ProjectileType::PROJECTILE_BASKETBALL,    0,  75  },
	{ ProjectileType::PROJECTILE_KERNEL,        0,  20  },
	{ ProjectileType::PROJECTILE_COBBIG,        0,  300 },
	{ ProjectileType::PROJECTILE_BUTTER,        0,  40  },
	{ ProjectileType::PROJECTILE_ZOMBIE_PEA,    0,  20  },
	{ ProjectileType::PROJECTILE_FROSTSTAR,     0,  20  },
	{ ProjectileType::PROJECTILE_FIRESPIKE,     0,  40  },
	{ ProjectileType::PROJECTILE_PLASMA_PEA,    0,  40  },
	{ ProjectileType::PROJECTILE_MINI_PEA,      0,  3   },
	{ ProjectileType::PROJECTILE_MINI_SNOWPEA,  0,  3   },
	{ ProjectileType::PROJECTILE_MINI_FIREBALL, 0,  6   },
	{ ProjectileType::PROJECTILE_MINI_PLASMA_PEA, 0, 6  },
	{ ProjectileType::PROJECTILE_MINI_CABBAGE,  0,  6   },
	{ ProjectileType::PROJECTILE_MINI_MELON,    0,  12  },
	{ ProjectileType::PROJECTILE_MINI_PUFF,     0,  3   },
	{ ProjectileType::PROJECTILE_MINI_WINTERMELON, 0, 12 },
	{ ProjectileType::PROJECTILE_MINI_STAR,     0,  3   },
	{ ProjectileType::PROJECTILE_MINI_SPIKE,    0,  3   },
	{ ProjectileType::PROJECTILE_MINI_BASKETBALL, 0, 11 },
	{ ProjectileType::PROJECTILE_MINI_KERNEL,   0,  3   },
	{ ProjectileType::PROJECTILE_MINI_COBBIG,   0,  45  },
	{ ProjectileType::PROJECTILE_MINI_BUTTER,   0,  6   },
	{ ProjectileType::PROJECTILE_MINI_ZOMBIE_PEA, 0, 3  },
	{ ProjectileType::PROJECTILE_MINI_FROSTSTAR, 0, 3   },
	{ ProjectileType::PROJECTILE_MINI_FIRESPIKE, 0, 6   },
	{ ProjectileType::PROJECTILE_FIREPUFF,      0,  40  },
	{ ProjectileType::PROJECTILE_MINI_FIREPUFF, 0,  6   },
	{ ProjectileType::PROJECTILE_COCONUT,       0,  200 },
	{ ProjectileType::PROJECTILE_GARLIC_CLOVE,  0,  20  },
	{ ProjectileType::PROJECTILE_GARLIC_BULB,   0,  40  },
	{ ProjectileType::PROJECTILE_BELLADONNA_BERRY, 0, 20 }
};

// Each full-size projectile and its mini version. Mini projectiles behave like their
// full-size version, with 15% of the damage, drawn at MINI_PEA_SCALE.
static const ProjectileType gMiniProjectilePairs[][2] = {
	{ ProjectileType::PROJECTILE_PEA,           ProjectileType::PROJECTILE_MINI_PEA         },
	{ ProjectileType::PROJECTILE_SNOWPEA,       ProjectileType::PROJECTILE_MINI_SNOWPEA     },
	{ ProjectileType::PROJECTILE_FIREBALL,      ProjectileType::PROJECTILE_MINI_FIREBALL    },
	{ ProjectileType::PROJECTILE_PLASMA_PEA,    ProjectileType::PROJECTILE_MINI_PLASMA_PEA  },
	{ ProjectileType::PROJECTILE_CABBAGE,       ProjectileType::PROJECTILE_MINI_CABBAGE     },
	{ ProjectileType::PROJECTILE_MELON,         ProjectileType::PROJECTILE_MINI_MELON       },
	{ ProjectileType::PROJECTILE_PUFF,          ProjectileType::PROJECTILE_MINI_PUFF        },
	{ ProjectileType::PROJECTILE_WINTERMELON,   ProjectileType::PROJECTILE_MINI_WINTERMELON },
	{ ProjectileType::PROJECTILE_STAR,          ProjectileType::PROJECTILE_MINI_STAR        },
	{ ProjectileType::PROJECTILE_SPIKE,         ProjectileType::PROJECTILE_MINI_SPIKE       },
	{ ProjectileType::PROJECTILE_BASKETBALL,    ProjectileType::PROJECTILE_MINI_BASKETBALL  },
	{ ProjectileType::PROJECTILE_KERNEL,        ProjectileType::PROJECTILE_MINI_KERNEL      },
	{ ProjectileType::PROJECTILE_COBBIG,        ProjectileType::PROJECTILE_MINI_COBBIG      },
	{ ProjectileType::PROJECTILE_BUTTER,        ProjectileType::PROJECTILE_MINI_BUTTER      },
	{ ProjectileType::PROJECTILE_ZOMBIE_PEA,    ProjectileType::PROJECTILE_MINI_ZOMBIE_PEA  },
	{ ProjectileType::PROJECTILE_FROSTSTAR,     ProjectileType::PROJECTILE_MINI_FROSTSTAR   },
	{ ProjectileType::PROJECTILE_FIRESPIKE,     ProjectileType::PROJECTILE_MINI_FIRESPIKE   },
	{ ProjectileType::PROJECTILE_FIREPUFF,      ProjectileType::PROJECTILE_MINI_FIREPUFF    }
};

// The Fire Scaredy-shroom's puff moves and draws like a puff, and burns like a fire spike.
static bool IsPuffType(ProjectileType theBaseType)
{
	return theBaseType == ProjectileType::PROJECTILE_PUFF || theBaseType == ProjectileType::PROJECTILE_FIREPUFF;
}

// Projectiles that burn: splash within their row, melt chill, can't hurt fire-resistant zombies.
static bool IsFireType(ProjectileType theBaseType)
{
	return
		theBaseType == ProjectileType::PROJECTILE_FIREBALL ||
		theBaseType == ProjectileType::PROJECTILE_PLASMA_PEA ||
		theBaseType == ProjectileType::PROJECTILE_FIRESPIKE ||
		theBaseType == ProjectileType::PROJECTILE_FIREPUFF;
}

// What the Garlic-pult throws: the same image, small for a clove and big for the bulb that diverts zombies.
// The scales are the same in art/GarlicPult/build.js.
static const float GARLIC_CLOVE_SCALE = 0.6f;
static const float GARLIC_BULB_SCALE = 0.8f;

static bool IsGarlicType(ProjectileType theBaseType)
{
	return theBaseType == ProjectileType::PROJECTILE_GARLIC_CLOVE || theBaseType == ProjectileType::PROJECTILE_GARLIC_BULB;
}

static ProjectileType GetFullSizeProjectileType(ProjectileType theType)
{
	for (int i = 0; i < (int)LENGTH(gMiniProjectilePairs); i++)
	{
		if (gMiniProjectilePairs[i][1] == theType)
			return gMiniProjectilePairs[i][0];
	}
	return theType;
}

static ProjectileType GetMiniProjectileType(ProjectileType theType)
{
	for (int i = 0; i < (int)LENGTH(gMiniProjectilePairs); i++)
	{
		if (gMiniProjectilePairs[i][0] == theType)
			return gMiniProjectilePairs[i][1];
	}
	return theType;
}

// Mini projectiles are drawn at this scale.
static const float MINI_PEA_SCALE = 0.5f;

// Blast radius of the cob, and of the mini cob.
static const int COB_BLAST_RADIUS = 115;
static const int MINI_COB_BLAST_RADIUS = 57;

// Fire/plasma pea reanims: where the pea sits on screen relative to mPos, and
// where it sits inside the reanim. Used to keep a scaled or mirrored reanim
// centered on the projectile.
static const float FIRE_PEA_CENTER_X = 15.0f;
static const float FIRE_PEA_CENTER_Y = 14.0f;
static const float FIRE_PEA_REANIM_CENTER_X = 40.0f;
static const float FIRE_PEA_REANIM_CENTER_Y = 39.0f;

Projectile::Projectile()
{
}

Projectile::~Projectile()
{
	AttachmentDie(mAttachmentID);
}

void Projectile::ProjectileInitialize(int theX, int theY, int theRenderOrder, int theRow, ProjectileType theProjectileType)
{
	int aGridX = mBoard->PixelToGridXKeepOnBoard(theX, theY);
	mProjectileType = theProjectileType;
	mPosX = theX;
	mPosY = theY;
	mPosZ = 0.0f;
	mVelX = 0.0f;
	mVelY = 0.0f;
	mVelZ = 0.0f;
	mAccZ = 0.0f;
	mShadowY = mBoard->GridToPixelY(aGridX, theRow) + 67.0f;
	mHitTorchwoodGridX = -1;
	mMotionType = ProjectileMotion::MOTION_STRAIGHT;
	mFrame = 0;
	mNumFrames = 1;
	mRow = theRow;
	mCobTargetX = 0.0f;
	mDamageRangeFlags = 0;
	mDead = false;
	mAttachmentID = AttachmentID::ATTACHMENTID_NULL;
	mCobTargetRow = 0;
	mTargetZombieID = ZombieID::ZOMBIEID_NULL;
	mOnHighGround = mBoard->mGridSquareType[aGridX][theRow] == GridSquareType::GRIDSQUARE_HIGH_GROUND;
	if (mBoard->StageHasRoof())
	{
		mShadowY -= 12.0f;
	}
	mRenderOrder = theRenderOrder;
	mRotation = 0.0f;
	mRotationSpeed = 0.0f;
	mWidth = 40;
	mHeight = 40;
	mProjectileAge = 0;
	mClickBackoffCounter = 0;
	mAnimTicksPerFrame = 0;
	ProjectileType aBaseType = GetBaseType();

	if (aBaseType == ProjectileType::PROJECTILE_CABBAGE || aBaseType == ProjectileType::PROJECTILE_BUTTER)
	{
		mRotation = -7 * PI / 25;  // DEG_TO_RAD(-50.4f);
		mRotationSpeed = RandRangeFloat(-0.08f, -0.02f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_MELON || aBaseType == ProjectileType::PROJECTILE_WINTERMELON)
	{
		mRotation = -2 * PI / 5;  // DEG_TO_RAD(-72.0f);
		mRotationSpeed = RandRangeFloat(-0.08f, -0.02f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COCONUT || aBaseType == ProjectileType::PROJECTILE_BELLADONNA_BERRY || IsGarlicType(aBaseType))
	{
		// They are held at this angle when the pult lets go of them.
		mRotation = -1.3f;
		mRotationSpeed = RandRangeFloat(-0.08f, -0.03f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_KERNEL)
	{
		mRotation = 0.0f;
		mRotationSpeed = RandRangeFloat(-0.2f, -0.08f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_SNOWPEA)
	{
		AttachSnowTrail();
	}
	else if (aBaseType == ProjectileType::PROJECTILE_FIREBALL)
	{
		ConvertToFireball(-100);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		ConvertToPlasmaPea(-100);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COBBIG)
	{
		mWidth = IMAGE_REANIM_COBCANNON_COB->GetWidth();
		mHeight = IMAGE_REANIM_COBCANNON_COB->GetHeight();
		mRotation = PI / 2;
	}
	else if (IsPuffType(aBaseType))
	{
		AttachPuffTrail();
	}
	else if (aBaseType == ProjectileType::PROJECTILE_BASKETBALL)
	{
		mRotation = RandRangeFloat(0.0f, 2 * PI);
		mRotationSpeed = RandRangeFloat(0.05f, 0.1f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_STAR || aBaseType == ProjectileType::PROJECTILE_FROSTSTAR)
	{
		mShadowY += 15.0f;
		mRotationSpeed = RandRangeFloat(0.05f, 0.1f);
		if (Rand(2) == 0)
		{
			mRotationSpeed = -mRotationSpeed;
		}
	}

	mAnimCounter = 0;
	mX = (int)mPosX;
	mY = (int)mPosY;
}

Plant* Projectile::FindCollisionTargetPlant()
{
	Rect aProjectileRect = GetProjectileRect();

	Plant* aPlant = nullptr;
	while (mBoard->IteratePlants(aPlant))
	{
		if (aPlant->mRow != mRow)
			continue;

		if (GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA || (GetBaseType() == ProjectileType::PROJECTILE_FIREBALL && mMotionType == ProjectileMotion::MOTION_BACKWARDS))
		{
			if (aPlant->mSeedType == SeedType::SEED_PUFFSHROOM ||
				aPlant->mSeedType == SeedType::SEED_SUNSHROOM ||
				aPlant->mSeedType == SeedType::SEED_POTATOMINE ||
				aPlant->mSeedType == SeedType::SEED_BUTTERMINE ||
				aPlant->mSeedType == SeedType::SEED_SPIKEWEED ||
				aPlant->mSeedType == SeedType::SEED_SPIKEROCK ||
				aPlant->mSeedType == SeedType::SEED_LILYPAD)  
				continue;

			// They also fly over a ducked Bamboo Sprout and the flower pot below it, but not over its pumpkin.
			Plant* aNormalPlant = mBoard->GetTopPlantAt(aPlant->mPlantCol, aPlant->mRow, PlantPriority::TOPPLANT_ONLY_NORMAL_POSITION);
			if (aNormalPlant && aNormalPlant->IsDucked() && aPlant->mSeedType != SeedType::SEED_PUMPKINSHELL)
				continue;
		}

		Rect aPlantRect = aPlant->GetPlantRect();
		if (GetRectOverlap(aProjectileRect, aPlantRect) > 8)
		{
			if (GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA || (GetBaseType() == ProjectileType::PROJECTILE_FIREBALL && mMotionType == ProjectileMotion::MOTION_BACKWARDS))
			{
				return mBoard->GetTopPlantAt(aPlant->mPlantCol, aPlant->mRow, PlantPriority::TOPPLANT_EATING_ORDER);
			}
			else
			{
				return mBoard->GetTopPlantAt(aPlant->mPlantCol, aPlant->mRow, PlantPriority::TOPPLANT_CATAPULT_ORDER);
			}
		}
	}

	return nullptr;
}

bool Projectile::PeaAboutToHitTorchwood()
{
	if (mMotionType != ProjectileMotion::MOTION_STRAIGHT)
		return false;

	ProjectileType aBaseType = GetBaseType();
	if (aBaseType != ProjectileType::PROJECTILE_PEA && aBaseType != ProjectileType::PROJECTILE_SNOWPEA)
		return false;

	Plant* aPlant = nullptr;
	while (mBoard->IteratePlants(aPlant))
	{
		if ((aPlant->mSeedType == SeedType::SEED_TORCHWOOD || aPlant->mSeedType == SeedType::SEED_RANDOMTORCHWOOD) &&
			aPlant->mRow == mRow && !aPlant->NotOnGround() && mHitTorchwoodGridX != aPlant->mPlantCol)
		{
			Rect aPlantAttackRect = aPlant->GetPlantAttackRect(PlantWeapon::WEAPON_PRIMARY);
			Rect aProjectileRect = GetProjectileRect();
			aProjectileRect.mX += 40;

			if (GetRectOverlap(aPlantAttackRect, aProjectileRect) > 10)
			{
				return true;
			}
		}
	}

	return false;
}

Zombie* Projectile::FindCollisionTarget()
{
	if (PeaAboutToHitTorchwood())  
		return nullptr;

	Rect aProjectileRect = GetProjectileRect();
	Zombie* aBestZombie = nullptr;
	int aMinX = 0;

	Zombie* aZombie = nullptr;
	while (mBoard->IterateZombies(aZombie))
	{
		if ((aZombie->mZombieType == ZombieType::ZOMBIE_BOSS || aZombie->mRow == mRow) && aZombie->EffectedByDamage((unsigned int)mDamageRangeFlags))
		{
			if (aZombie->mZombiePhase == ZombiePhase::PHASE_SNORKEL_WALKING_IN_POOL && mPosZ >= 45.0f)
			{
				continue;
			}

			if (GetBaseType() == ProjectileType::PROJECTILE_STAR && mProjectileAge < 25 && mVelX >= 0.0f && aZombie->mZombieType == ZombieType::ZOMBIE_DIGGER)
			{
				continue;
			}
			if (GetBaseType() == ProjectileType::PROJECTILE_FROSTSTAR && mProjectileAge < 25 && mVelX >= 0.0f && aZombie->mZombieType == ZombieType::ZOMBIE_DIGGER)
			{
				continue;
			}

			Rect aZombieRect = aZombie->GetZombieRect();
			if (GetRectOverlap(aProjectileRect, aZombieRect) > 0)
			{
				if (aBestZombie == nullptr || aZombie->mX < aMinX)
				{
					aBestZombie = aZombie;
					aMinX = aZombie->mX;
				}
			}
		}
	}

	return aBestZombie;
}

void Projectile::CheckForCollision()
{
	if (mMotionType == ProjectileMotion::MOTION_PUFF && mProjectileAge >= 75)
	{
		Die();
		return;
	}

	if (mPosX > WIDE_BOARD_WIDTH || mPosX + mWidth < 0.0f)
	{
		Die();
		return;
	}

	if (mMotionType == ProjectileMotion::MOTION_HOMING)
	{
		Zombie* aZombie = mBoard->ZombieTryToGet(mTargetZombieID);
		if (aZombie && aZombie->EffectedByDamage((unsigned int)mDamageRangeFlags))
		{
			Rect aProjectileRect = GetProjectileRect();
			Rect aZombieRect = aZombie->GetZombieRect();
			if (GetRectOverlap(aProjectileRect, aZombieRect) >= 0 && mPosY > aZombieRect.mY&& mPosY < aZombieRect.mY + aZombieRect.mHeight)
			{
				DoImpact(aZombie);
			}
		}
		return;
	}

	if ((GetBaseType() == ProjectileType::PROJECTILE_STAR || GetBaseType() == ProjectileType::PROJECTILE_FROSTSTAR) && (mPosY > 600.0f || mPosY < 0.0f))
	{
		Die();
		return;
	}

	if ((GetBaseType() == ProjectileType::PROJECTILE_PEA || GetBaseType() == ProjectileType::PROJECTILE_STAR || GetBaseType() == ProjectileType::PROJECTILE_FROSTSTAR) && mShadowY - mPosY > 90.0f)
	{
		return;
	}

	if (mMotionType == ProjectileMotion::MOTION_FLOAT_OVER)
	{
		return;
	}

	if (GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA || (GetBaseType() == ProjectileType::PROJECTILE_FIREBALL && mMotionType == ProjectileMotion::MOTION_BACKWARDS))
	{
		Plant* aPlant = FindCollisionTargetPlant();
		if (aPlant)
		{
			if (aPlant->mSeedType == SeedType::SEED_DEFLECTORNUT && !aPlant->NotOnGround() &&
				aPlant->mPlantHealth > 0 && aPlant->mOnBungeeState == PlantOnBungeeState::NOT_ON_BUNGEE)
			{
				// Return incoming zombie peas as ordinary plant peas and fireballs as plant fireballs,
				// keeping minis mini.
				bool aIsFireball = GetBaseType() == ProjectileType::PROJECTILE_FIREBALL;
				if (!aIsFireball)
					mProjectileType = IsMini() ? ProjectileType::PROJECTILE_MINI_PEA : ProjectileType::PROJECTILE_PEA;
				mMotionType = ProjectileMotion::MOTION_STRAIGHT;
				if (aIsFireball)
				{
					// Re-attach the flame so it is oriented for the new direction of travel.
					AttachmentDie(mAttachmentID);
					AttachFirePeaReanim(ReanimationType::REANIM_FIRE_PEA);
				}
				mDamageRangeFlags = aPlant->GetDamageRangeFlags(PlantWeapon::WEAPON_PRIMARY);
				mOnHighGround = aPlant->IsOnHighGround();
				mVelX = 3.33f;
				mVelY = mVelZ = mAccZ = 0.0f;
				mHitTorchwoodGridX = -1;
				aPlant->FlashDeflectorShield();
				mApp->PlayFoley(FoleyType::FOLEY_SHIELD_HIT);
				return;
			}
			const ProjectileDefinition& aProjectileDef = GetProjectileDef();
			aPlant->mPlantHealth -= aProjectileDef.mDamage;
			aPlant->mEatenFlashCountdown = max(aPlant->mEatenFlashCountdown, 25);

			mApp->PlayFoley(FoleyType::FOLEY_SPLAT);
			mApp->AddTodParticle(mPosX - 3.0f, mPosY + 17.0f, mRenderOrder + 1, ParticleEffect::PARTICLE_PEA_SPLAT);
			Die();
		}
		return;
	}

	Zombie* aZombie = FindCollisionTarget();
	if (aZombie)
	{
		if (aZombie->mOnHighGround && CantHitHighGround())
		{
			return;
		}

		DoImpact(aZombie);
	}
}

bool Projectile::CantHitHighGround()
{
	if (mMotionType == ProjectileMotion::MOTION_BACKWARDS || mMotionType == ProjectileMotion::MOTION_HOMING ||
		mMotionType == ProjectileMotion::MOTION_LOBBED)
		return false;

	ProjectileType aBaseType = GetBaseType();
	return (
		aBaseType == ProjectileType::PROJECTILE_PEA ||
		aBaseType == ProjectileType::PROJECTILE_SNOWPEA ||
		aBaseType == ProjectileType::PROJECTILE_FROSTSTAR ||
		aBaseType == ProjectileType::PROJECTILE_STAR ||
		IsPuffType(aBaseType) ||
		aBaseType == ProjectileType::PROJECTILE_FIREBALL ||
		aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA
		) && !mOnHighGround;
}

void Projectile::CheckForHighGround()
{
	float aShadowDelta = mShadowY - mPosY;
	ProjectileType aBaseType = GetBaseType();

	if (aBaseType == ProjectileType::PROJECTILE_PEA ||
		aBaseType == ProjectileType::PROJECTILE_SNOWPEA ||
		aBaseType == ProjectileType::PROJECTILE_FIREBALL ||
		aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA ||
		aBaseType == ProjectileType::PROJECTILE_SPIKE ||
		aBaseType == ProjectileType::PROJECTILE_FIRESPIKE ||
		aBaseType == ProjectileType::PROJECTILE_COBBIG)
	{
		if (aShadowDelta < 28.0f)
		{
			DoImpact(nullptr);
			return;
		}
	}

	if (IsPuffType(aBaseType) && aShadowDelta < 0.0f)
	{
		DoImpact(nullptr);
		return;
	}

	if ((aBaseType == ProjectileType::PROJECTILE_STAR || aBaseType == ProjectileType::PROJECTILE_FROSTSTAR) && aShadowDelta < 23.0f)
	{
		DoImpact(nullptr);
		return;
	}

	if (CantHitHighGround())
	{
		int aGridX = mBoard->PixelToGridXKeepOnBoard(mPosX + 30, mPosY);
		if (mBoard->mGridSquareType[aGridX][mRow] == GridSquareType::GRIDSQUARE_HIGH_GROUND)
		{
			DoImpact(nullptr);
		}
	}
}

bool Projectile::IsSplashDamage(Zombie* theZombie)
{
	if (mProjectileType && theZombie && theZombie->IsFireResistant())
		return false;

	ProjectileType aBaseType = GetBaseType();
	return
		aBaseType == ProjectileType::PROJECTILE_MELON ||
		aBaseType == ProjectileType::PROJECTILE_WINTERMELON ||
		aBaseType == ProjectileType::PROJECTILE_FIREBALL ||
		aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA ||
		aBaseType == ProjectileType::PROJECTILE_FIRESPIKE ||
		aBaseType == ProjectileType::PROJECTILE_FIREPUFF;
}

unsigned int Projectile::GetDamageFlags(Zombie* theZombie)
{
	unsigned int aDamageFlags = 0U;

	if (IsSplashDamage(theZombie))
	{
		SetBit(aDamageFlags, (int)DamageFlags::DAMAGE_HITS_SHIELD_AND_BODY, true);
	}
	else if (mMotionType == ProjectileMotion::MOTION_LOBBED || mMotionType == ProjectileMotion::MOTION_BACKWARDS)
	{
		SetBit(aDamageFlags, (int)DamageFlags::DAMAGE_BYPASSES_SHIELD, true);
	}
	else if (mMotionType == ProjectileMotion::MOTION_STAR && mVelX < 0.0f)
	{
		SetBit(aDamageFlags, (int)DamageFlags::DAMAGE_BYPASSES_SHIELD, true);
	}

	ProjectileType aBaseType = GetBaseType();
	if (aBaseType == ProjectileType::PROJECTILE_SNOWPEA || aBaseType == ProjectileType::PROJECTILE_WINTERMELON ||
		aBaseType == ProjectileType::PROJECTILE_FROSTSTAR || aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		SetBit(aDamageFlags, (int)DamageFlags::DAMAGE_FREEZE, true);
	}
	if (IsFireType(aBaseType))
	{
		SetBit(aDamageFlags, (int)DamageFlags::DAMAGE_FIRE, true);
	}

	return aDamageFlags;
}

bool Projectile::IsZombieHitBySplash(Zombie* theZombie)
{
	Rect aProjectileRect = GetProjectileRect();
	ProjectileType aBaseType = GetBaseType();
	if (aBaseType == ProjectileType::PROJECTILE_FIREBALL || aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		aProjectileRect.mWidth = 100;
	}

	int aRowDeviation = theZombie->mRow - mRow;
	Rect aZombieRect = theZombie->GetZombieRect();
	if (theZombie->IsFireResistant() && IsFireType(aBaseType))
	{
		return false;
	}

	if (theZombie->mZombieType == ZombieType::ZOMBIE_BOSS)
	{
		aRowDeviation = 0;
	}
	if (IsFireType(aBaseType))
	{
		if (aRowDeviation != 0)
		{
			return false;
		}
	}
	else if (aRowDeviation > 1 || aRowDeviation < -1)
	{
		return false;
	}

	return theZombie->EffectedByDamage((unsigned int)mDamageRangeFlags) && GetRectOverlap(aProjectileRect, aZombieRect) >= 0;
}

void Projectile::DoSplashDamage(Zombie* theZombie)
{
	const ProjectileDefinition& aProjectileDef = GetProjectileDef();

	int aZombiesGetSplashed = 0;
	Zombie* aZombie = nullptr;
	while (mBoard->IterateZombies(aZombie))
	{
		if (aZombie != theZombie && IsZombieHitBySplash(aZombie))
		{
			aZombiesGetSplashed++;
		}
	}

	int aOriginalDamage = aProjectileDef.mDamage;
	int aSplashDamage = aProjectileDef.mDamage / 3;
	int aMaxSplashDamageAmount = aSplashDamage * 7;
	ProjectileType aBaseType = GetBaseType();
	if (IsFireType(aBaseType))
	{
		aMaxSplashDamageAmount = aOriginalDamage;
	}
	int aSplashDamageAmount = aSplashDamage * aZombiesGetSplashed;
	if (aSplashDamageAmount > aMaxSplashDamageAmount)
	{
		//aSplashDamage *= aMaxSplashDamageAmount / aSplashDamage;
		aSplashDamage = aOriginalDamage * aMaxSplashDamageAmount / (aSplashDamageAmount * 3);
		aSplashDamage = max(aSplashDamage, 1);
	}

	aZombie = nullptr;
	while (mBoard->IterateZombies(aZombie))
	{
		if (IsZombieHitBySplash(aZombie))
		{
			unsigned int aDamageFlags = GetDamageFlags(aZombie);
			if (aZombie == theZombie)
			{
				aZombie->TakeDamage(aOriginalDamage, aDamageFlags);
			}
			else
			{
				aZombie->TakeDamage(aSplashDamage, aDamageFlags);
			}
		}
	}
}

// After its hit a coconut stays on the board, unseen, and shoves the zombie: fast at first, then slower.
void Projectile::UpdateKnockBack()
{
	Zombie* aZombie = mBoard->ZombieTryToGet(mTargetZombieID);
	if (aZombie == nullptr || !aZombie->CanBeKnockedBack() || mCobTargetX <= 0.0f)
	{
		Die();
		return;
	}

	float aStep = min(max(mCobTargetX * 0.12f, 0.5f), mCobTargetX);
	mCobTargetX -= aStep;
	aZombie->KnockBack(aStep);
}

void Projectile::UpdateLobMotion()
{
	if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG && mPosZ < -700.0f)
	{
		mVelZ = 8.0f;
		mRow = mCobTargetRow;
		mPosX = mCobTargetX;
		int aCobTargetCol = mBoard->PixelToGridXKeepOnBoard(mCobTargetX, 0);
		mPosY = mBoard->GridToPixelY(aCobTargetCol, mCobTargetRow);
		mShadowY = mPosY + 67.0f;
		mRotation = -PI / 2;
	}

	mVelZ += mAccZ;
	if (mApp->mGameMode == GameMode::GAMEMODE_CHALLENGE_HIGH_GRAVITY)
	{
		mVelZ += mAccZ;
	}
	mPosX += mVelX;
	mPosY += mVelY;
	mPosZ += mVelZ;

	bool isRising = mVelZ < 0.0f;
	if (isRising && (GetBaseType() == ProjectileType::PROJECTILE_BASKETBALL || GetBaseType() == ProjectileType::PROJECTILE_COBBIG))
	{
		return;
	}
	if (mProjectileAge > 20)
	{
		if (isRising)
		{
			return;
		}

		float aMinCollisionZ = 0.0f;
		if (GetBaseType() == ProjectileType::PROJECTILE_BUTTER)
		{
			aMinCollisionZ = -32.0f;
		}
		else if (GetBaseType() == ProjectileType::PROJECTILE_BASKETBALL)
		{
			aMinCollisionZ = 60.0f;
		}
		else if (GetBaseType() == ProjectileType::PROJECTILE_MELON || GetBaseType() == ProjectileType::PROJECTILE_WINTERMELON)
		{
			aMinCollisionZ = -35.0f;
		}
		else if (GetBaseType() == ProjectileType::PROJECTILE_COCONUT)
		{
			aMinCollisionZ = -24.0f;
		}
		else if (GetBaseType() == ProjectileType::PROJECTILE_CABBAGE || GetBaseType() == ProjectileType::PROJECTILE_KERNEL ||
			IsPuffType(GetBaseType()))
		{
			aMinCollisionZ = -30.0f;
		}
		else if (IsGarlicType(GetBaseType()) || GetBaseType() == ProjectileType::PROJECTILE_BELLADONNA_BERRY)
		{
			// Counted from where it was thrown, which is high up. This puts the burst in the zombie's face.
			aMinCollisionZ = 4.0f;
		}
		else if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG)
		{
			aMinCollisionZ = -60.0f;
		}
		if (mBoard->mPlantRow[mRow] == PlantRowType::PLANTROW_POOL)
		{
			aMinCollisionZ += 40.0f;
		}

		if (mPosZ <= aMinCollisionZ)
		{
			return;
		}
	}

	Plant* aPlant = nullptr;
	Zombie* aZombie = nullptr;
	if (GetBaseType() == ProjectileType::PROJECTILE_BASKETBALL || GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA)
	{
		aPlant = FindCollisionTargetPlant();
	}
	else
	{
		aZombie = FindCollisionTarget();
	}

	float aGroundZ = 80.0f;
	if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG)
	{
		aGroundZ = -40.0f;
	}
	bool hitGround = mPosZ > aGroundZ;
	if (aZombie == nullptr && aPlant == nullptr && !hitGround)
	{
		return;
	}

	if (aPlant)
	{
		Plant* aUmbrellaPlant = mBoard->FindUmbrellaPlant(aPlant->mPlantCol, aPlant->mRow);
		if (aUmbrellaPlant)
		{
			if (aUmbrellaPlant->mState == PlantState::STATE_UMBRELLA_REFLECTING)
			{
				mApp->PlayFoley(FoleyType::FOLEY_SPLAT);
				int aRenderPosition = Board::MakeRenderOrder(RenderLayer::RENDER_LAYER_TOP, 0, 1);
				mApp->AddTodParticle(mPosX + 20.0f, mPosY + 20.0f, aRenderPosition, ParticleEffect::PARTICLE_UMBRELLA_REFLECT);
				Die();
			}
			else if (aUmbrellaPlant->mState != PlantState::STATE_UMBRELLA_TRIGGERED)
			{
				mApp->PlayFoley(FoleyType::FOLEY_UMBRELLA);
				aUmbrellaPlant->DoSpecial();
			}
		}
		else
		{
			aPlant->mPlantHealth -= GetProjectileDef().mDamage;
			aPlant->mEatenFlashCountdown = max(aPlant->mEatenFlashCountdown, 25);
			mApp->PlayFoley(FoleyType::FOLEY_SPLAT);
			Die();
		}
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG)
	{
		if (GetGargantuars(mRow, mPosX + 80, mPosY + 40, GetCobBlastRadius(), 1)){
			mBoard->mGargantuarsKilled++;
			if (mBoard->mGargantuarsKilled >= 2 && !mApp->mPlayedQuickplay)
				mApp->GetAchievement(ACHIEVEMENT_POPCORN_PARTY);
		}
		mBoard->KillAllZombiesInRadius(mRow, mPosX + 80, mPosY + 40, GetCobBlastRadius(), 1, true, mDamageRangeFlags);
		DoImpact(nullptr);
	}
	else
	{
		DoImpact(aZombie);
	}
}

void Projectile::UpdateNormalMotion()
{
	if (mMotionType == ProjectileMotion::MOTION_BACKWARDS)
	{
		mPosX -= 3.33f;
	}
	else if (mMotionType == ProjectileMotion::MOTION_HOMING)
	{
		Zombie* aZombie = mBoard->ZombieTryToGet(mTargetZombieID);
		if (aZombie && aZombie->EffectedByDamage((unsigned int)mDamageRangeFlags))
		{
			Rect aZombieRect = aZombie->GetZombieRect();
			SexyVector2 aTargetCenter(aZombie->ZombieTargetLeadX(0.0f), aZombieRect.mY + aZombieRect.mHeight / 2);
			SexyVector2 aProjectileCenter(mPosX + mWidth / 2, mPosY + mHeight / 2);
			SexyVector2 aToTarget = (aTargetCenter - aProjectileCenter).Normalize();
			SexyVector2 aMotion(mVelX, mVelY);

			aMotion += aToTarget * (0.001f * mProjectileAge);
			aMotion = aMotion.Normalize();
			aMotion *= 2.0f;

			mVelX = aMotion.x;
			mVelY = aMotion.y;
			mRotation = -atan2(mVelY, mVelX);
		}

		mPosY += mVelY;
		mPosX += mVelX;
		mShadowY += mVelY;
		mRow = mBoard->PixelToGridYKeepOnBoard(mPosX, mPosY);
	}
	else if (mMotionType == ProjectileMotion::MOTION_STAR)
	{
		mPosY += mVelY;
		mPosX += mVelX;
		mShadowY += mVelY;

		if (mVelY != 0.0f)
		{
			mRow = mBoard->PixelToGridYKeepOnBoard(mPosX, mPosY);
		}
	}
	else if (mMotionType == ProjectileMotion::MOTION_BEE)
	{
		if (mProjectileAge < 60)
		{
			mPosY -= 0.5f;
		}
		mPosX += 3.33f;
	}
	else if (mMotionType == ProjectileMotion::MOTION_FLOAT_OVER)
	{
		if (mVelZ < 0.0f)
		{
			mVelZ += 0.002f;
			mVelZ = min(mVelZ, 0.0f);
			mPosY += mVelZ;
			mRotation = 0.3f - 0.7f * mVelZ * PI * 0.25f;
		}
		mPosX += 0.4f;
	}
	else if (mMotionType == ProjectileMotion::MOTION_BEE_BACKWARDS)
	{
		if (mProjectileAge < 60)
		{
			mPosY -= 0.5f;
		}
		mPosX -= 3.33f;
	}
	else if (mMotionType == ProjectileMotion::MOTION_THREEPEATER)
	{
		mPosX += 3.33f;
		mPosY += mVelY;
		mVelY *= 0.97f;
		mShadowY += mVelY;
	}
	else
	{
		mPosX += 3.33f;
	}

	if (mApp->mGameMode == GameMode::GAMEMODE_CHALLENGE_HIGH_GRAVITY)
	{
		if (mMotionType == ProjectileMotion::MOTION_FLOAT_OVER)
		{
			mVelZ += 0.004f;
		}
		else
		{
			mVelZ += 0.2f;
		}

		mPosY += mVelZ;
	}

	CheckForCollision();
	CheckForHighGround();
}

void Projectile::UpdateMotion()
{
	if (mAnimTicksPerFrame > 0)
	{
		mAnimCounter = (mAnimCounter + 1) % (mNumFrames * mAnimTicksPerFrame);
		mFrame = mAnimCounter / mAnimTicksPerFrame;
	}

	int aOldRow = mRow;
	float aOldY = mBoard->GetPosYBasedOnRow(mPosX, mRow);
	if (mMotionType == ProjectileMotion::MOTION_LOBBED)
	{
		UpdateLobMotion();
	}
	else
	{
		UpdateNormalMotion();
	}

	float aSlopeHeightChange = mBoard->GetPosYBasedOnRow(mPosX, aOldRow) - aOldY;
	if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG)
	{
		aSlopeHeightChange = 0.0f;  
	}
	if (mMotionType == ProjectileMotion::MOTION_FLOAT_OVER)
	{
		mPosY += aSlopeHeightChange;
	}
	if (mMotionType == ProjectileMotion::MOTION_LOBBED)
	{
		mPosY += aSlopeHeightChange;
		mPosZ -= aSlopeHeightChange;
	}
	mShadowY += aSlopeHeightChange;
	mX = (int)mPosX;
	mY = (int)(mPosY + mPosZ);
}

void Projectile::PlayImpactSound(Zombie* theZombie)
{
	bool aPlayHelmSound = true;
	bool aPlaySplatSound = true;
	if (GetBaseType() == ProjectileType::PROJECTILE_KERNEL)
	{
		mApp->PlayFoley(FoleyType::FOLEY_KERNEL_SPLAT);
		aPlayHelmSound = false;
		aPlaySplatSound = false;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_BUTTER)
	{
		mApp->PlayFoley(FoleyType::FOLEY_BUTTER);
		aPlaySplatSound = false;
	}
	else if ((GetBaseType() == ProjectileType::PROJECTILE_FIREBALL || GetBaseType() == ProjectileType::PROJECTILE_PLASMA_PEA ||
		GetBaseType() == ProjectileType::PROJECTILE_FIREPUFF) && IsSplashDamage(theZombie))
	{
		mApp->PlayFoley(FoleyType::FOLEY_IGNITE);
		aPlayHelmSound = false;
		aPlaySplatSound = false;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_MELON || GetBaseType() == ProjectileType::PROJECTILE_WINTERMELON)
	{
		mApp->PlayFoley(FoleyType::FOLEY_MELONIMPACT);
		aPlaySplatSound = false;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_COCONUT)
	{
		mApp->PlayFoley(FoleyType::FOLEY_BOWLINGIMPACT);
		aPlaySplatSound = false;
	}

	if (aPlayHelmSound && theZombie)
	{
		if (theZombie->mHelmType == HELMTYPE_PAIL)
		{
			mApp->PlayFoley(FoleyType::FOLEY_SHIELD_HIT);
			aPlaySplatSound = false;
		}
		else if (theZombie->mHelmType == HELMTYPE_TRAFFIC_CONE || theZombie->mHelmType == HELMTYPE_DIGGER || theZombie->mHelmType == HELMTYPE_FOOTBALL)
		{
			mApp->PlayFoley(FoleyType::FOLEY_PLASTIC_HIT);
		}
	}

	if (aPlaySplatSound)
	{
		mApp->PlayFoley(FoleyType::FOLEY_SPLAT);
	}
}

void Projectile::DoImpact(Zombie* theZombie)
{
	PlayImpactSound(theZombie);
	ProjectileType aBaseType = GetBaseType();
	// Measured before the hit, which may break the zombie's helmet.
	float aKnockBack = aBaseType == ProjectileType::PROJECTILE_COCONUT && theZombie ? theZombie->GetKnockBackDistance() : 0.0f;

	if (IsSplashDamage(theZombie))
	{
		// Plasma peas are fire and ice at once, so they keep the chill.
		if (IsFireType(aBaseType) && aBaseType != ProjectileType::PROJECTILE_PLASMA_PEA && theZombie)
		{
			theZombie->RemoveColdEffects();
		}

		DoSplashDamage(theZombie);
	}
	else if (theZombie)
	{
		unsigned int aDamageFlags = GetDamageFlags(theZombie);
		theZombie->TakeDamage(GetProjectileDef().mDamage, aDamageFlags);
	}

	float aLastPosX = mPosX - mVelX;
	float aLastPosY = mPosY + mPosZ - mVelY - mVelZ;
	ParticleEffect aEffect = ParticleEffect::PARTICLE_NONE;
	float aSplatPosX = mPosX + 12.0f;
	float aSplatPosY = mPosY + 12.0f;
	if (aBaseType == ProjectileType::PROJECTILE_MELON)
	{
		AddImpactParticle(aLastPosX + 30.0f, aLastPosY + 30.0f, mRenderOrder + 1, ParticleEffect::PARTICLE_MELONSPLASH);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_WINTERMELON)
	{
		AddImpactParticle(aLastPosX + 30.0f, aLastPosY + 30.0f, mRenderOrder + 1, ParticleEffect::PARTICLE_WINTERMELON);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COBBIG)
	{
		int aRenderOrder = Board::MakeRenderOrder(RenderLayer::RENDER_LAYER_GROUND, mCobTargetRow, 2);
		AddImpactParticle(mPosX + 80.0f, mPosY + 40.0f, aRenderOrder, ParticleEffect::PARTICLE_BLASTMARK);
		AddImpactParticle(mPosX + 80.0f, mPosY + 40.0f, mRenderOrder + 1, ParticleEffect::PARTICLE_POPCORNSPLASH);
		mApp->PlaySample(SOUND_DOOMSHROOM);
		if (IsMini())
		{
			mBoard->ShakeBoard(1, -2);
		}
		else
		{
			mBoard->ShakeBoard(3, -4);
		}
	}
	else if (aBaseType == ProjectileType::PROJECTILE_PEA)
	{
		aSplatPosX -= 15.0f;
		aEffect = ParticleEffect::PARTICLE_PEA_SPLAT;
	}
	else if (aBaseType == ProjectileType::PROJECTILE_SNOWPEA)
	{
		aSplatPosX -= 15.0f;
		aEffect = ParticleEffect::PARTICLE_SNOWPEA_SPLAT;
	}
	else if (IsFireType(aBaseType))
	{
		if (IsSplashDamage(theZombie))
		{
			// The mini burst is half size; lower it so it still starts at the same height.
			float aFireScale = IsMini() ? MINI_PEA_SCALE : 1.0f;
			float aFireOffsetY = IsMini() ? 20.0f : 0.0f;
			Reanimation* aFireReanim = mApp->AddReanimation(mPosX + 38.0f, mPosY - 20.0f + aFireOffsetY, mRenderOrder + 1, ReanimationType::REANIM_JALAPENO_FIRE);
			aFireReanim->mAnimTime = 0.25f;
			aFireReanim->mAnimRate = 24.0f;
			aFireReanim->OverrideScale(0.7f * aFireScale, 0.4f * aFireScale);
		}
		if (aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
		{
			aSplatPosX -= 15.0f;
			aEffect = ParticleEffect::PARTICLE_SNOWPEA_SPLAT;
		}
	}
	else if (aBaseType == ProjectileType::PROJECTILE_STAR)
	{
		aEffect = ParticleEffect::PARTICLE_STAR_SPLAT;
	}
	else if (aBaseType == ProjectileType::PROJECTILE_FROSTSTAR)
	{
		aEffect = ParticleEffect::PARTICLE_STAR_SPLAT;
	}
	else if (aBaseType == ProjectileType::PROJECTILE_PUFF)
	{
		aSplatPosX -= 20.0f;
		aEffect = ParticleEffect::PARTICLE_PUFF_SPLAT;
	}
	else if (aBaseType == ProjectileType::PROJECTILE_CABBAGE)
	{
		aSplatPosX = aLastPosX - 38.0f;
		aSplatPosY = aLastPosY + 23.0f;
		aEffect = ParticleEffect::PARTICLE_CABBAGE_SPLAT;
	}
	else if (aBaseType == ProjectileType::PROJECTILE_BUTTER)
	{
		aSplatPosX = aLastPosX - 20.0f;
		aSplatPosY = aLastPosY + 63.0f;
		aEffect = ParticleEffect::PARTICLE_BUTTER_SPLAT;

		if (theZombie)
		{
			theZombie->ApplyButter();
		}
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COCONUT)
	{
		AddImpactReanim(ReanimationType::REANIM_COCONUT_BURST, IMAGE_REANIM_COCONUTPULT_COCONUT, 1.0f);
	}
	else if (IsGarlicType(aBaseType))
	{
		bool aIsBulb = aBaseType == ProjectileType::PROJECTILE_GARLIC_BULB;
		AddImpactReanim(ReanimationType::REANIM_GARLIC_BURST, IMAGE_REANIM_GARLIC_PROJECTILE, aIsBulb ? 1.0f : 0.5f);
		if (aIsBulb && theZombie)
		{
			theZombie->ApplyGarlic();
		}
	}
	else if (aBaseType == ProjectileType::PROJECTILE_BELLADONNA_BERRY)
	{
		AddImpactReanim(ReanimationType::REANIM_BELLADONNA_BURST, IMAGE_REANIM_BELLADONNA_BERRY, 1.0f);
		if (theZombie)
		{
			theZombie->ApplyPoison();
		}
	}

	if (aEffect != ParticleEffect::PARTICLE_NONE)
	{
		if (theZombie)
		{
			float aPosX = aSplatPosX + 52.0f - theZombie->mX;
			float aPosY = aSplatPosY - theZombie->mY;
			if (theZombie->mZombiePhase == ZombiePhase::PHASE_SNORKEL_WALKING_IN_POOL || theZombie->mZombiePhase == ZombiePhase::PHASE_DOLPHIN_WALKING_IN_POOL)
			{
				aPosY += 60.0f;
			}
			if (mMotionType == ProjectileMotion::MOTION_BACKWARDS)
			{
				aPosX -= 80.0f;
			}
			else if (mPosX > theZombie->mX + 40 && mMotionType != ProjectileMotion::MOTION_LOBBED)
			{
				aPosX -= 60.0f;
			}

			aPosY = ClampFloat(aPosY, 20.0f, 100.0f);
			TodParticleSystem* aSplat = theZombie->AddAttachedParticle(aPosX, aPosY, aEffect);
			if (aSplat && IsMini())
			{
				aSplat->OverrideScale(nullptr, MINI_PEA_SCALE);
			}
		}
		else
		{
			AddImpactParticle(aSplatPosX, aSplatPosY, mRenderOrder + 1, aEffect);
		}
	}

	if (aKnockBack > 0.0f && theZombie->CanBeKnockedBack())
	{
		mMotionType = ProjectileMotion::MOTION_KNOCKBACK;
		mTargetZombieID = mBoard->ZombieGetID(theZombie);
		mCobTargetX = aKnockBack;
		return;
	}

	Die();
}

// Plays a one-shot animation in the middle of the projectile, which is drawn with theImage.
void Projectile::AddImpactReanim(ReanimationType theReanimType, Image* theImage, float theScale)
{
	float aPosX = mPosX + theImage->GetWidth() * 0.5f;
	float aPosY = mPosY + mPosZ + theImage->GetHeight() * 0.5f;
	Reanimation* aReanim = mApp->AddReanimation(aPosX, aPosY, mRenderOrder + 1, theReanimType);
	aReanim->mLoopType = ReanimLoopType::REANIM_PLAY_ONCE;
	aReanim->mAnimRate = 24.0f;
	aReanim->OverrideScale(theScale, theScale);
}

void Projectile::Update()
{
	mProjectileAge++;
	if (mApp->mGameScene != GameScenes::SCENE_PLAYING && !mBoard->mCutScene->ShouldRunUpsellBoard())
		return;

	if (mMotionType == ProjectileMotion::MOTION_KNOCKBACK)
	{
		UpdateKnockBack();
		return;
	}

	int aTime = 20;
	if (GetBaseType() == ProjectileType::PROJECTILE_PEA ||
		GetBaseType() == ProjectileType::PROJECTILE_SNOWPEA ||
		GetBaseType() == ProjectileType::PROJECTILE_CABBAGE ||
		GetBaseType() == ProjectileType::PROJECTILE_MELON ||
		GetBaseType() == ProjectileType::PROJECTILE_WINTERMELON ||
		GetBaseType() == ProjectileType::PROJECTILE_KERNEL ||
		GetBaseType() == ProjectileType::PROJECTILE_BUTTER ||
		GetBaseType() == ProjectileType::PROJECTILE_COBBIG ||
		GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA ||
		GetBaseType() == ProjectileType::PROJECTILE_SPIKE ||
		GetBaseType() == ProjectileType::PROJECTILE_FIRESPIKE ||
		GetBaseType() == ProjectileType::PROJECTILE_BELLADONNA_BERRY ||
		GetBaseType() == ProjectileType::PROJECTILE_COCONUT || IsGarlicType(GetBaseType()))
	{
		aTime = 0;
	}
	if (mProjectileAge > aTime)
	{
		mRenderOrder = Board::MakeRenderOrder(RenderLayer::RENDER_LAYER_PROJECTILE, mRow, 0);
	}

	if (mClickBackoffCounter > 0)
	{
		mClickBackoffCounter--;
	}
	mRotation += mRotationSpeed;

	UpdateMotion();
	AttachmentUpdateAndMove(mAttachmentID, mPosX, mPosY + mPosZ);
}

void Projectile::Draw(Graphics* g)
{
	if (mMotionType == ProjectileMotion::MOTION_KNOCKBACK)
		return;

	const ProjectileDefinition& aProjectileDef = GetProjectileDef();

	Image* aImage;
	float aScale = 1.0f;
	if (GetBaseType() == ProjectileType::PROJECTILE_COBBIG)
	{
		aImage = IMAGE_REANIM_COBCANNON_COB;
		aScale = 0.9f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_PEA || GetBaseType() == ProjectileType::PROJECTILE_ZOMBIE_PEA)
	{
		aImage = IMAGE_PROJECTILEPEA;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_SNOWPEA)
	{
		aImage = IMAGE_PROJECTILESNOWPEA;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_FIREBALL || GetBaseType() == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		// Drawn by the attached fire pea reanim, which is already scaled for mini peas.
		aImage = nullptr;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_SPIKE)
	{
		aImage = IMAGE_PROJECTILECACTUS;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_FIRESPIKE)
	{
		aImage = IMAGE_PROJECTILEFIRECACTUS;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_STAR)
	{
		aImage = IMAGE_PROJECTILE_STAR;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_FROSTSTAR)
	{
		aImage = IMAGE_PROJECTILE_FROSTSTAR;
	}
	else if (IsPuffType(GetBaseType()))
	{
		aImage = IMAGE_PUFFSHROOM_PUFF1;
		aScale = TodAnimateCurveFloat(0, 30, mProjectileAge, 0.3f, 1.0f, TodCurves::CURVE_LINEAR);
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_BASKETBALL)
	{
		aImage = IMAGE_REANIM_ZOMBIE_CATAPULT_BASKETBALL;
		aScale = 1.1f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_CABBAGE)
	{
		aImage = IMAGE_REANIM_CABBAGEPULT_CABBAGE;
		aScale = 1.0f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_KERNEL)
	{
		aImage = IMAGE_REANIM_CORNPULT_KERNAL;
		aScale = 0.95f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_BUTTER)
	{
		aImage = IMAGE_REANIM_CORNPULT_BUTTER;
		aScale = 0.8f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_MELON)
	{
		aImage = IMAGE_REANIM_MELONPULT_MELON;
		aScale = 1.0f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_WINTERMELON)
	{
		aImage = IMAGE_REANIM_WINTERMELON_PROJECTILE;
		aScale = 1.0f;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_COCONUT)
	{
		aImage = IMAGE_REANIM_COCONUTPULT_COCONUT;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_GARLIC_CLOVE)
	{
		aImage = IMAGE_REANIM_GARLIC_PROJECTILE;
		aScale = GARLIC_CLOVE_SCALE;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_GARLIC_BULB)
	{
		aImage = IMAGE_REANIM_GARLIC_PROJECTILE;
		aScale = GARLIC_BULB_SCALE;
	}
	else if (GetBaseType() == ProjectileType::PROJECTILE_BELLADONNA_BERRY)
	{
		aImage = IMAGE_REANIM_BELLADONNA_BERRY;
	}
	else
	{
		TOD_ASSERT();
	}
	if (IsMini())
	{
		aScale *= MINI_PEA_SCALE;
	}

	bool aMirror = false;
	if (mMotionType == ProjectileMotion::MOTION_BEE_BACKWARDS)
	{
		aMirror = true;
	}

	if (aImage)
	{
		TOD_ASSERT(aProjectileDef.mImageRow < aImage->mNumRows);
		TOD_ASSERT(mFrame < aImage->mNumCols);

		int aCelWidth = aImage->GetCelWidth();
		int aCelHeight = aImage->GetCelHeight();
		Rect aSrcRect(aCelWidth * mFrame, aCelHeight * aProjectileDef.mImageRow, aCelWidth, aCelHeight);
		Color aTint = GetBaseType() == ProjectileType::PROJECTILE_FIREPUFF ? FIRE_PUFF_COLOR : Color::White;
		if (FloatApproxEqual(mRotation, 0.0f) && FloatApproxEqual(aScale, 1.0f))
		{
			Rect aDestRect(0, 0, aCelWidth, aCelHeight);
			Graphics aTintG(*g);
			if (aTint != Color::White)
			{
				aTintG.SetColorizeImages(true);
				aTintG.SetColor(aTint);
			}
			aTintG.DrawImageMirror(aImage, aDestRect, aSrcRect, aMirror);
		}
		else
		{
			float aOffsetX = mPosX + aCelWidth * 0.5f;
			float aOffsetY = mPosZ + mPosY + aCelHeight * 0.5f;
			SexyTransform2D aTransform;
			TodScaleRotateTransformMatrix(aTransform, aOffsetX + mBoard->mX, aOffsetY + mBoard->mY, mRotation, aScale, aScale);
			TodBltMatrix(g, aImage, aTransform, g->mClipRect, aTint, g->mDrawMode, aSrcRect);
		}
	}

	if (mAttachmentID != AttachmentID::ATTACHMENTID_NULL)
	{
		Graphics theParticleGraphics(*g);
		MakeParentGraphicsFrame(&theParticleGraphics);
		AttachmentDraw(mAttachmentID, &theParticleGraphics, false);
	}
}

void Projectile::DrawShadow(Graphics* g)
{
	if (mMotionType == ProjectileMotion::MOTION_KNOCKBACK)
		return;

	int aCelCol = 0;
	float aScale = 1.0f;
	float aStretch = 1.0f;
	float aOffsetX = mPosX - mX;
	float aOffsetY = mPosY - mY;

	int aGridX = mBoard->PixelToGridXKeepOnBoard(mX, mY);
	bool isHighGround = false;
	if (mBoard->mGridSquareType[aGridX][mRow] == GridSquareType::GRIDSQUARE_HIGH_GROUND)
	{
		isHighGround = true;
	}
	if (mOnHighGround && !isHighGround)
	{
		aOffsetY += HIGH_GROUND_HEIGHT;
	}
	else if (!mOnHighGround && isHighGround)
	{
		aOffsetY -= HIGH_GROUND_HEIGHT;
	}

	if (mBoard->StageIsNight())
	{
		aCelCol = 1;
	}

	switch (GetBaseType())
	{
	case ProjectileType::PROJECTILE_PEA:
	case ProjectileType::PROJECTILE_ZOMBIE_PEA:
		aOffsetX += 3.0f;
		break;

	case ProjectileType::PROJECTILE_SNOWPEA:
		aOffsetX += -1.0f;
		aScale = 1.3f;
		break;

	case ProjectileType::PROJECTILE_FROSTSTAR:
	case ProjectileType::PROJECTILE_STAR:
		aOffsetX += 7.0f;
		break;

	case ProjectileType::PROJECTILE_CABBAGE:
	case ProjectileType::PROJECTILE_KERNEL:
	case ProjectileType::PROJECTILE_BUTTER:
	case ProjectileType::PROJECTILE_MELON:
	case ProjectileType::PROJECTILE_COCONUT:
	case ProjectileType::PROJECTILE_GARLIC_CLOVE:
	case ProjectileType::PROJECTILE_GARLIC_BULB:
	case ProjectileType::PROJECTILE_BELLADONNA_BERRY:
	case ProjectileType::PROJECTILE_WINTERMELON:
		aOffsetX += 3.0f;
		aOffsetY += 10.0f;
		aScale = 1.6f;
		break;

	case ProjectileType::PROJECTILE_PUFF:
	case ProjectileType::PROJECTILE_FIREPUFF:
		return;
		
	case ProjectileType::PROJECTILE_COBBIG:
		aScale = 1.0f;
		aStretch = 3.0f;
		aOffsetX += 57.0f;
		break;

	case ProjectileType::PROJECTILE_FIREBALL:
	case ProjectileType::PROJECTILE_PLASMA_PEA:
		aScale = 1.4f;
		break;
	}

	if (mMotionType == ProjectileMotion::MOTION_LOBBED)
	{
		float aHeight = ClampFloat(-mPosZ, 0.0f, 200.0f);
		aScale *= 200.0f / (aHeight + 200.0f);
	}

	if (IsMini())
	{
		// Shrink the shadow around its center rather than its top-left corner.
		float aFullWidth = IMAGE_PEA_SHADOWS->GetCelWidth() * aScale * aStretch;
		float aFullHeight = IMAGE_PEA_SHADOWS->GetCelHeight() * aScale;
		aScale *= MINI_PEA_SCALE;
		aOffsetX += aFullWidth * (1.0f - MINI_PEA_SCALE) * 0.5f;
		aOffsetY += aFullHeight * (1.0f - MINI_PEA_SCALE) * 0.5f;
	}

	TodDrawImageCelScaledF(g, IMAGE_PEA_SHADOWS, aOffsetX, (mShadowY - mPosY + aOffsetY), aCelCol, 0, aScale * aStretch, aScale);
}

void Projectile::Die()
{
	mDead = true;

	if (IsPuffType(GetBaseType()) || GetBaseType() == ProjectileType::PROJECTILE_SNOWPEA)
	{
		AttachmentCrossFade(mAttachmentID, "FadeOut");
		AttachmentDetach(mAttachmentID);
	}
	else
	{
		AttachmentDie(mAttachmentID);
	}
}

Rect Projectile::GetProjectileRect()
{
	ProjectileType aBaseType = GetBaseType();
	if (aBaseType == ProjectileType::PROJECTILE_PEA ||
		aBaseType == ProjectileType::PROJECTILE_SNOWPEA ||
		aBaseType == ProjectileType::PROJECTILE_ZOMBIE_PEA)
	{
		return Rect(mX - 15, mY, mWidth + 15, mHeight);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COBBIG)
	{
		int aRadius = GetCobBlastRadius();
		return Rect(mX + mWidth / 2 - aRadius, mY + mHeight / 2 - aRadius, aRadius * 2, aRadius * 2);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_MELON || aBaseType == ProjectileType::PROJECTILE_WINTERMELON)
	{
		return Rect(mX + 20, mY, 60, mHeight);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_FIREBALL || aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		return Rect(mX, mY, mWidth - 10, mHeight);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_SPIKE || aBaseType == ProjectileType::PROJECTILE_FIRESPIKE)
	{
		return Rect(mX - 25, mY, mWidth + 25, mHeight);
	}
	else
	{
		return Rect(mX, mY, mWidth, mHeight);
	}
}

void Projectile::ConvertToRandom(int theGridX)
{
	if (mHitTorchwoodGridX == theGridX)
		return;

	// Picked evenly. Mini projectiles become the mini version of the pick, and can
	// also become a mini plasma pea.
	static const ProjectileType aProjectileTypes[] = {
		ProjectileType::PROJECTILE_FIREBALL,
		ProjectileType::PROJECTILE_SNOWPEA,
		ProjectileType::PROJECTILE_WINTERMELON,
		ProjectileType::PROJECTILE_MELON,
		ProjectileType::PROJECTILE_BASKETBALL,
		ProjectileType::PROJECTILE_BUTTER,
		ProjectileType::PROJECTILE_KERNEL,
		ProjectileType::PROJECTILE_CABBAGE,
		ProjectileType::PROJECTILE_PUFF,
		ProjectileType::PROJECTILE_STAR,
		ProjectileType::PROJECTILE_SPIKE,
		ProjectileType::PROJECTILE_PLASMA_PEA  // Mini only: must stay last.
	};
	int aNumTypes = (int)LENGTH(aProjectileTypes);
	if (!IsMini())
	{
		aNumTypes--;
	}
	ProjectileType aBaseType = aProjectileTypes[Rand(aNumTypes)];
	if (aBaseType == ProjectileType::PROJECTILE_BASKETBALL && Rand(6) == 1)
		aBaseType = ProjectileType::PROJECTILE_COBBIG;

	// Remove the incoming snow pea's trail before attaching the new effect.
	AttachmentDie(mAttachmentID);
	// These keep a mini pea mini.
	if (aBaseType == ProjectileType::PROJECTILE_FIREBALL)
	{
		ConvertToFireball(theGridX);
		return;
	}
	if (aBaseType == ProjectileType::PROJECTILE_PLASMA_PEA)
	{
		ConvertToPlasmaPea(theGridX);
		return;
	}

	mProjectileType = IsMini() ? GetMiniProjectileType(aBaseType) : aBaseType;
	mHitTorchwoodGridX = theGridX;
	mRotation = 0.0f;
	mRotationSpeed = 0.0f;
	if (aBaseType == ProjectileType::PROJECTILE_SNOWPEA)
	{
		AttachSnowTrail();
	}
	else if (aBaseType == ProjectileType::PROJECTILE_PUFF)
	{
		AttachPuffTrail();
	}
	else if (aBaseType == ProjectileType::PROJECTILE_CABBAGE || aBaseType == ProjectileType::PROJECTILE_BUTTER)
	{
		mRotation = -7 * PI / 25;
		mRotationSpeed = RandRangeFloat(-0.08f, -0.02f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_MELON || aBaseType == ProjectileType::PROJECTILE_WINTERMELON)
	{
		mRotation = -2 * PI / 5;
		mRotationSpeed = RandRangeFloat(-0.08f, -0.02f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_KERNEL)
	{
		mRotationSpeed = RandRangeFloat(-0.2f, -0.08f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_STAR || aBaseType == ProjectileType::PROJECTILE_BASKETBALL)
	{
		mRotationSpeed = RandRangeFloat(0.05f, 0.1f);
	}
	else if (aBaseType == ProjectileType::PROJECTILE_COBBIG)
	{
		mWidth = IMAGE_REANIM_COBCANNON_COB->GetWidth();
		mHeight = IMAGE_REANIM_COBCANNON_COB->GetHeight();
		mRotation = PI / 2;
		mCobTargetRow = mRow;
	}
}

void Projectile::ConvertToFireball(int theGridX)
{
	if (mHitTorchwoodGridX == theGridX)
		return;

	mProjectileType = IsMini() ? ProjectileType::PROJECTILE_MINI_FIREBALL : ProjectileType::PROJECTILE_FIREBALL;
	mHitTorchwoodGridX = theGridX;
	mApp->PlayFoley(FoleyType::FOLEY_FIREPEA);

	AttachFirePeaReanim(ReanimationType::REANIM_FIRE_PEA);
}

void Projectile::ConvertToPlasmaPea(int theGridX)
{
	if (mHitTorchwoodGridX == theGridX)
		return;

	mProjectileType = IsMini() ? ProjectileType::PROJECTILE_MINI_PLASMA_PEA : ProjectileType::PROJECTILE_PLASMA_PEA;
	mHitTorchwoodGridX = theGridX;
	mApp->PlayFoley(FoleyType::FOLEY_FIREPEA);

	AttachSnowTrail();
	AttachFirePeaReanim(ReanimationType::REANIM_PLASMA_PEA);
}

void Projectile::ConvertToPea(int theGridX)
{
	if (mHitTorchwoodGridX == theGridX)
		return;

	AttachmentDie(mAttachmentID);
	mProjectileType = IsMini() ? ProjectileType::PROJECTILE_MINI_PEA : ProjectileType::PROJECTILE_PEA;
	mHitTorchwoodGridX = theGridX;
	mApp->PlayFoley(FoleyType::FOLEY_THROW);
}

void Projectile::AttachSnowTrail()
{
	TodParticleSystem* aTrail = mApp->AddTodParticle(mPosX + 8.0f, mPosY + 13.0f, 400000, ParticleEffect::PARTICLE_SNOWPEA_TRAIL);
	if (aTrail && IsMini())
	{
		aTrail->OverrideScale(nullptr, MINI_PEA_SCALE);
	}
	AttachParticle(mAttachmentID, aTrail, 8.0f, 13.0f);
}

void Projectile::AttachFirePeaReanim(ReanimationType theReanimType)
{
	float aScaleX = IsMini() ? MINI_PEA_SCALE : 1.0f;
	float aScaleY = aScaleX;
	if (mMotionType == ProjectileMotion::MOTION_BACKWARDS)
	{
		aScaleX = -aScaleX;
	}

	// Place the reanim so the pea inside it stays centered on the projectile at any
	// scale. At full size this gives the original offsets: (-25, -25), or (55, -25) mirrored.
	float aOffsetX = FIRE_PEA_CENTER_X - FIRE_PEA_REANIM_CENTER_X * aScaleX;
	float aOffsetY = FIRE_PEA_CENTER_Y - FIRE_PEA_REANIM_CENTER_Y * aScaleY;
	Reanimation* aFirePeaReanim = mApp->AddReanimation(0.0f, 0.0f, 0, theReanimType);
	if (aScaleX != 1.0f || aScaleY != 1.0f)
	{
		aFirePeaReanim->OverrideScale(aScaleX, aScaleY);
	}

	aFirePeaReanim->SetPosition(mPosX + aOffsetX, mPosY + aOffsetY);
	aFirePeaReanim->mLoopType = ReanimLoopType::REANIM_LOOP;
	aFirePeaReanim->mAnimRate = RandRangeFloat(50.0f, 80.0f);
	AttachReanim(mAttachmentID, aFirePeaReanim, aOffsetX, aOffsetY);
}

void Projectile::AttachPuffTrail()
{
	TodParticleSystem* aTrail = mApp->AddTodParticle(mPosX + 13.0f, mPosY + 13.0f, 400000, ParticleEffect::PARTICLE_PUFFSHROOM_TRAIL);
	if (aTrail && IsMini())
	{
		aTrail->OverrideScale(nullptr, MINI_PEA_SCALE);
	}
	if (aTrail && GetBaseType() == ProjectileType::PROJECTILE_FIREPUFF)
	{
		aTrail->OverrideColor(nullptr, FIRE_PUFF_COLOR);
	}
	AttachParticle(mAttachmentID, aTrail, 13.0f, 13.0f);
}

// Adds a particle effect, half size for mini projectiles.
void Projectile::AddImpactParticle(float theX, float theY, int theRenderOrder, ParticleEffect theEffect)
{
	TodParticleSystem* aParticle = mApp->AddTodParticle(theX, theY, theRenderOrder, theEffect);
	if (aParticle && IsMini())
	{
		aParticle->OverrideScale(nullptr, MINI_PEA_SCALE);
	}
}

int Projectile::GetCobBlastRadius()
{
	return IsMini() ? MINI_COB_BLAST_RADIUS : COB_BLAST_RADIUS;
}

bool Projectile::IsMini()
{
	return GetBaseType() != mProjectileType;
}

// Mini projectiles behave like their full-size version; only damage and size differ.
ProjectileType Projectile::GetBaseType()
{
	return GetFullSizeProjectileType(mProjectileType);
}

ProjectileDefinition& Projectile::GetProjectileDef()
{
	ProjectileDefinition& aProjectileDef = gProjectileDefinition[(int)mProjectileType];
	TOD_ASSERT(aProjectileDef.mProjectileType == mProjectileType);

	return aProjectileDef;
}

bool Projectile::GetGargantuars(int theRow, int theX, int theY, int theRadius, int theRowRange)
{
	Zombie* aZombie = nullptr;
	while (mBoard->IterateZombies(aZombie))
	{
		if (!aZombie->IsDeadOrDying() && !aZombie->mMindControlled && (aZombie->mZombieType == ZombieType::ZOMBIE_GARGANTUAR || aZombie->mZombieType == ZombieType::ZOMBIE_REDEYE_GARGANTUAR))
		{
			Rect aZombieRect = aZombie->GetZombieRect();
			int aRowDist = aZombie->mRow - theRow;

			if (aRowDist <= theRowRange && aRowDist >= -theRowRange && GetCircleRectOverlap(theX, theY, theRadius, aZombieRect))
				return true;
		}
	}
	return false;
}

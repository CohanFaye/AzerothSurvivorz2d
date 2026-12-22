import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARMOR_SLOT_COUNT,
  ARMOR_TIER_PRICES,
  ARMOR_VISUAL_SLOT_INDICES,
  getArmorSlotsKey,
  getClassArmorSpec,
  getEquippedArmorSlots,
  getExtraSlotBonus,
  getWeaponTierBonus,
} from './armor';
import { parseSaveBundle, sanitizeSavedRun, serializeSaveBundle } from './storage';
import { applyStickDeadzone, findNextFocusableIndex, readGamepadInput } from './gamepad';
import { CLASS_EFFECT_THEMES, getClassEffectTheme, pickThemeParticleColor } from './classEffects';
import { canPlaySound, getSpellSoundKind, sfx } from './audio';
import {
  BATTLE_TRACK,
  BOSS_TRACK,
  getBattleIntensity,
  getPickupComboFreq,
  MENU_TRACK,
  midiToFreq,
  resolveMusicTrack,
} from './music';
import {
  applyBetaUnlocks,
  angleToCardinalDir,
  BETA_UNLOCK_ALL,
  cardinalDirToAngle,
  isBetaUnlockedSave,
  CHEST_KILL_INTERVAL,
  MAX_LEVEL,
  buildArmorSets,
  buildUpgradePool,
  getAttackPoseFromTimer,
  getRunFrame,
  getWeaponMountOffset,
  vectorToCardinalDir,
  calculateBossHp,
  calculateEnemyHp,
  calculateXpToNext,
  canCombo,
  clampLevel,
  commitRunRewardsToMeta,
  computeAimAngle,
  computeClassEffectiveStats,
  computeClassStatBreakdown,
  computeMetaBonuses,
  computeOnScreenChestPosition,
  createDefaultMeta,
  formatClock,
  getClassById,
  getCompatibleClassesForRace,
  getCompatibleRacesForClass,
  getClassPointsSpent,
  getClassStats,
  getClassTalentTree,
  getDungeonForZone,
  getEnemyArchetype,
  getEnemyStatMultiplier,
  getEquippedSetCount,
  getRaceById,
  getRacePassiveMultipliers,
  getRequiredZoneForDungeon,
  getSavedClassLevel,
  getSavedClassSpells,
  getSavedClassUpgrades,
  getUpgradeDedupeKey,
  getXpShardKind,
  getXpShardStyle,
  getXpShardValue,
  hasDuplicateUpgradeChoices,
  isDungeonHeroicCleared,
  isDungeonHeroicUnlocked,
  isTalentUnlocked,
  isTargetInArc,
  isZoneCleared,
  isZoneUnlocked,
  loadMetaFromRaw,
  pickUpgradeChoices,
  purchaseArmorPiece,
  recordRunStats,
  resetClassTalents,
  resolveCombo,
  resolveDungeonDifficulty,
  resolveInitialSelection,
  rollCrit,
  saveClassBuildOnClear,
  spendTalentPoint,
  toggleOrPurchaseArmorPiece,
  unlockNextZone,
  UPGRADE_VALUES,
  formatWholeDamage,
  ZONE_COUNTDOWN_SEC,
  getCountdownWholeSecond,
  getCountdownUrgency,
} from './rules';
import {
  ATMOSPHERE_CONFIG,
  CORE_UPGRADES,
  WOW_CLASSES,
  WOW_DUNGEONS,
  WOW_RACES,
  WOW_ZONES,
  ZONE_THEMES,
} from './data';

test('data completeness matches original Azeroth Survivors counts', () => {
  assert.equal(WOW_CLASSES.length, 13);
  assert.equal(WOW_RACES.length, 27);
  assert.equal(WOW_ZONES.length, 23);
  for (const cls of WOW_CLASSES) {
    assert.equal(cls.spells.length, 5, `${cls.name} must have 5 spells`);
  }
  for (const z of WOW_ZONES) {
    assert.equal(z.npcs.length, 5, `${z.name} must have 5 NPCs`);
    assert.ok(z.boss.length > 0, `${z.name} must have a boss`);
  }

  // Warrior Charge removed and replaced with Storm Bolt
  const warrior = getClassById('warrior');
  assert.ok(!warrior.spells.some((s) => s.id === 'war_charge' || s.name === 'Charge'));
  const stormBolt = warrior.spells.find((s) => s.id === 'war_stormbolt');
  assert.ok(stormBolt, 'Warrior must have Storm Bolt');
  assert.equal(stormBolt.name, 'Storm Bolt');
  assert.equal(stormBolt.kind, 'proj');
});

test('all 13 classes have unique valid WoW talent trees', () => {
  const seenNodeIds = new Set<string>();
  for (const cls of WOW_CLASSES) {
    const tree = getClassTalentTree(cls.id);
    if (cls.id === 'demonhunter') {
      assert.equal(tree.length, 2, 'Demon Fighter has 2 specs');
    } else if (cls.id === 'druid') {
      assert.equal(tree.length, 4, 'Nature Mage has 4 specs');
    } else {
      assert.equal(tree.length, 3, `${cls.name} must have 3 specs`);
    }

    for (const spec of tree) {
      assert.equal(spec.nodes.length, 5, `${cls.name} ${spec.name} must have 5 nodes`);
      const specNodeIds = new Set(spec.nodes.map((n) => n.id));
      for (const node of spec.nodes) {
        assert.ok(!seenNodeIds.has(node.id), `duplicate talent id: ${node.id}`);
        seenNodeIds.add(node.id);
        assert.ok(Object.keys(node.effects).length > 0, `${node.id} must have real effects`);
        if (node.req) {
          assert.ok(specNodeIds.has(node.req), `${node.id} req ${node.req} must exist in spec`);
        }
        if (node.reqAny) {
          for (const reqId of node.reqAny) {
            assert.ok(specNodeIds.has(reqId), `${node.id} reqAny ${reqId} must exist in spec`);
          }
        }
      }
    }
  }
});

test('loadMetaFromRaw enforces default unlocks and handles corrupt JSON', () => {
  const fallback = loadMetaFromRaw('{broken json');
  assert.ok(fallback.unlockedRaces.includes('human'));
  assert.ok(fallback.unlockedClasses.includes('warrior'));
  assert.ok(fallback.unlockedZones.includes('elwynn'));
  assert.equal(fallback.classSavedLevels.warrior, 1);

  const restored = loadMetaFromRaw(
    JSON.stringify({ gold: 450, talentPoints: 3, unlockedClasses: ['mage'] })
  );
  assert.equal(restored.gold, 450);
  assert.equal(restored.talentPoints, 3);
  assert.ok(restored.unlockedClasses.includes('warrior'));
  assert.ok(restored.unlockedClasses.includes('mage'));
});

test('race/class compatibility matrix and resolver work accurately', () => {
  assert.equal(canCombo('dracthyr', 'evoker'), true);
  assert.equal(canCombo('human', 'evoker'), false);
  assert.equal(canCombo('tauren', 'druid'), true);
  assert.equal(canCombo('human', 'druid'), false);

  // Skyborne Sky Elves: exact 6 classes (Warrior, Hunter, Nature Mage, Mage, Shaman, Rogue)
  const skyElf = getRaceById('skyelf');
  assert.equal(skyElf.faction, 'Skyborne');
  assert.equal(skyElf.name, 'Sky Elf');
  assert.equal(getRacePassiveMultipliers('skyelf').moveMult, 1.09);
  const skyAllowed = ['warrior', 'hunter', 'druid', 'mage', 'shaman', 'rogue'];
  for (const cls of WOW_CLASSES) {
    assert.equal(
      canCombo('skyelf', cls.id),
      skyAllowed.includes(cls.id),
      `skyelf compatibility mismatch for ${cls.id}`
    );
  }

  const meta = createDefaultMeta();
  meta.unlockedRaces.push('nightelf');
  meta.unlockedClasses.push('druid');

  const resolvedRace = resolveCombo(meta, 'race', 'human', 'druid');
  assert.equal(resolvedRace.classId, 'warrior');
  assert.ok(resolvedRace.notice);

  const resolvedClass = resolveCombo(meta, 'class', 'human', 'druid');
  assert.equal(resolvedClass.raceId, 'nightelf');
  assert.ok(resolvedClass.notice);
});

test('upgrade pool strictly contains 10 core + 20 active class spell cards', () => {
  const pool = buildUpgradePool('mage', { mag_bolt: 1 });
  assert.equal(pool.length, 30);
  assert.equal(pool.filter((c) => c.kind === 'core').length, 10);
  assert.equal(pool.filter((c) => c.kind === 'spell').length, 20);
  assert.equal(pool.filter((c) => c.isNewSkill).length, 16);

  let seed = 1;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const choices = pickUpgradeChoices('mage', { mag_bolt: 1 }, rng);
  assert.equal(choices.length, 3);
  assert.equal(new Set(choices.map((c) => c.id)).size, 3);
});

test('talents enforce prerequisites, respec, and stack with tier armor sets', () => {
  const meta = createDefaultMeta();
  meta.talentPoints = 6;
  meta.gold = 1000;

  // Row 1 and Capstone locked initially
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_deep').unlocked, true);
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_mortal').unlocked, false);
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_colossus').unlocked, false);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_mortal'), false);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_colossus'), false);

  // Invest 2 ranks into Row 0 Deep Wounds -> unlocks Mortal Wounds (req + 2 spec pts)
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_deep'), true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_deep'), true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_deep'), false, 'cannot exceed max rank 2');
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_mortal').unlocked, true);
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_tactician').unlocked, false, 'right branch still needs parent');

  // Invest 2 ranks into Mortal Wounds -> unlocks Colossus Smash capstone (4 spec pts + parent)
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_mortal'), true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_mortal'), true);
  assert.equal(isTalentUnlocked(meta, 'warrior', 'war_arms_colossus').unlocked, true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_colossus'), true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_colossus'), false, 'capstone max rank 1');
  assert.equal(meta.talentPoints, 1);
  assert.equal(getClassPointsSpent(meta, 'warrior'), 5);

  assert.equal(purchaseArmorPiece(meta, 'warrior_t1', 0, 100), true);
  assert.equal(purchaseArmorPiece(meta, 'warrior_t1', 0, 100), false, 'no duplicate purchase');
  assert.equal(purchaseArmorPiece(meta, 'warrior_t1', 1, 100), true);
  assert.equal(meta.gold, 800);

  // Deep Wounds (2*0.06=0.12) + Mortal Wounds (2*0.08=0.16) + Colossus (0.16) + Tier1(2) (0.12) = 0.56
  const bonuses = computeMetaBonuses(meta, 'warrior');
  assert.ok(Math.abs(bonuses.dmg - 0.56) < 0.0001);
  assert.equal(bonuses.hp, 25);

  assert.equal(purchaseArmorPiece(meta, 'warrior_t1', 2, 100), true);
  assert.equal(purchaseArmorPiece(meta, 'warrior_t1', 3, 100), true);
  const full = computeMetaBonuses(meta, 'warrior');
  assert.equal(full.armor, 5);
  // Mortal Wounds (2*0.03=0.06) + Tier1(4) (0.10) = 0.16
  assert.ok(Math.abs(full.cd - 0.16) < 0.0001);

  // Respec refunds all 5 spent points
  assert.equal(resetClassTalents(meta, 'warrior'), 5);
  assert.equal(meta.talentPoints, 6);
  assert.equal(getClassPointsSpent(meta, 'warrior'), 0);
});

test('progression helpers, enemy archetypes, clock format, and zone unlock work', () => {
  const meta = createDefaultMeta();
  const next = unlockNextZone(meta, 'elwynn');
  assert.equal(next?.id, 'durotar');
  assert.equal(unlockNextZone(meta, 'elwynn'), null, 'already unlocked');
  assert.equal(unlockNextZone(meta, 'themaw'), null, 'last zone');

  assert.equal(calculateXpToNext(1), 12);
  assert.ok(calculateXpToNext(5) > calculateXpToNext(1));
  assert.equal(calculateBossHp(1), 2400);
  assert.ok(calculateEnemyHp(300) > calculateEnemyHp(0));

  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(75), '01:15');
  assert.equal(formatClock(999, 600), '10:00');

  assert.equal(getEnemyArchetype('Harvest Golem', false), 'brute');
  assert.equal(getEnemyArchetype('Young Wolf', false), 'charger');
  assert.equal(getEnemyArchetype('Shadow Wisp', false), 'swarmer');
  assert.equal(getEnemyArchetype('Defias Pillager', false), 'weaver');
  assert.equal(getEnemyArchetype('Hogger', true), 'brute');

  assert.equal(getRacePassiveMultipliers('human').xpMult, 1.05);
  assert.equal(getRacePassiveMultipliers('goblin').goldMult, 1.15);
  assert.equal(getRacePassiveMultipliers('tauren').bonusHp, 32);
});

test('last-played race, class, and zone persist and resolve safely', () => {
  const saved = loadMetaFromRaw(
    JSON.stringify({
      unlockedRaces: ['human', 'nightelf'],
      unlockedClasses: ['warrior', 'druid'],
      unlockedZones: ['elwynn', 'westfall'],
      lastRaceId: 'nightelf',
      lastClassId: 'druid',
      lastZoneId: 'westfall',
    })
  );
  assert.deepEqual(resolveInitialSelection(saved), {
    raceId: 'nightelf',
    classId: 'druid',
    zoneId: 'westfall',
  });

  // Falls back safely if saved class/race is locked
  const locked = loadMetaFromRaw(
    JSON.stringify({
      lastRaceId: 'dracthyr',
      lastClassId: 'evoker',
      lastZoneId: 'themaw',
    })
  );
  assert.deepEqual(resolveInitialSelection(locked), {
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'elwynn',
  });
});

test('mouse aim angle and directional cleave arc detection work accurately', () => {
  assert.ok(Math.abs(computeAimAngle(100, 100, 200, 100) - 0) < 1e-6);
  assert.ok(Math.abs(computeAimAngle(100, 100, 100, 200) - Math.PI / 2) < 1e-6);
  assert.ok(Math.abs(computeAimAngle(100, 100, 0, 100) - Math.PI) < 1e-6);
  assert.ok(Math.abs(computeAimAngle(100, 100, 100, 100, 1.23) - 1.23) < 1e-6);

  // Aiming right (0 rad) with arc 1.5 rad (~86 deg)
  assert.equal(isTargetInArc(70, 0, 90, 14, 0, 1.5), true, 'directly in front');
  assert.equal(isTargetInArc(60, 20, 90, 14, 0, 1.5), true, 'within cone');
  assert.equal(isTargetInArc(-70, 0, 90, 14, 0, 1.5), false, 'behind hero');
  assert.equal(isTargetInArc(0, 70, 90, 14, 0, 1.5), false, 'side outside arc');
  assert.equal(isTargetInArc(150, 0, 90, 14, 0, 1.5), false, 'out of range');
  assert.equal(isTargetInArc(-10, 0, 90, 14, 0, 1.5), true, 'point-blank overlap hits');
});

test('all 13 classes have unique WoW Tier 1–5 armor + weapons with exact prices and weapon stats', () => {
  const seenSetNames = new Set<string>();
  const seenWeapons = new Set<string>();
  const expectedPrices = [300, 600, 900, 1200, 1500];

  for (const cls of WOW_CLASSES) {
    const spec = getClassArmorSpec(cls.id);
    const sets = buildArmorSets(cls.id);
    assert.equal(sets.length, 5, `${cls.name} must have 5 gear tiers`);
    assert.equal(sets[0].name, spec.t1Name);
    assert.equal(sets[1].name, spec.t2Name);
    assert.equal(sets[2].name, spec.t3Name);
    assert.equal(sets[3].name, spec.t4Name);
    assert.equal(sets[4].name, spec.t5Name);

    sets.forEach((set, idx) => {
      const tier = (idx + 1) as 1 | 2 | 3 | 4 | 5;
      assert.equal(set.tier, tier);
      assert.equal(set.price, expectedPrices[idx], `${cls.name} T${tier} price must be ${expectedPrices[idx]}g`);
      assert.equal(set.price, ARMOR_TIER_PRICES[tier]);
      assert.equal(set.pieces.length, ARMOR_SLOT_COUNT, `${cls.name} T${tier} must have 14 gear slots + 1 weapon`);
      assert.equal(new Set(set.pieces).size, ARMOR_SLOT_COUNT, `${cls.name} T${tier} must have unique piece names`);
      assert.ok(set.weaponBonus.length > 0, `${cls.name} T${tier} weapon must advertise stat bonus`);
      assert.ok(!seenSetNames.has(set.name), `duplicate T${tier} set name: ${set.name}`);
      assert.ok(!seenWeapons.has(set.pieces[4]), `duplicate T${tier} weapon: ${set.pieces[4]}`);
      seenSetNames.add(set.name);
      seenWeapons.add(set.pieces[4]);
    });
  }

  // Legacy & multi-tier slot precedence: highest owned tier overrides lower tiers per slot
  const owned = { paladin_t1: [0, 1, 2, 3, 4], paladin_t2: [0, 2, 4], paladin_t3: [1], paladin_t5: [4] };
  assert.deepEqual(
    getEquippedArmorSlots(owned, 'paladin'),
    [2, 3, 2, 1, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  );
  assert.equal(getArmorSlotsKey(getEquippedArmorSlots(owned, 'paladin')), '23215000000');
  assert.equal(getArmorSlotsKey(getEquippedArmorSlots(owned, 'paladin')).length, ARMOR_VISUAL_SLOT_INDICES.length);
  assert.deepEqual(getEquippedArmorSlots({}, 'warrior'), Array(ARMOR_SLOT_COUNT).fill(0));

  // Jewelry slots (11..14) do NOT change the visual sprite cache key
  const ownedWithJewelry = { ...owned, paladin_t4: [11, 12, 13, 14] };
  assert.equal(
    getArmorSlotsKey(getEquippedArmorSlots(ownedWithJewelry, 'paladin')),
    getArmorSlotsKey(getEquippedArmorSlots(owned, 'paladin'))
  );

  // Toggle purchase, unequip, re-equip, swap across tiers, weapon stats & set bonus tracking
  const meta = createDefaultMeta();
  meta.gold = 6000;

  // Buy T1 helm (slot 0) alone -> no set bonus, no weapon bonus
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 0, 300), 'bought');
  assert.equal(meta.gold, 5700);
  assert.deepEqual(
    getEquippedArmorSlots(meta.ownedPieces, 'paladin', meta.equippedPieces),
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  );
  const helmOnly = computeMetaBonuses(meta, 'paladin');
  assert.equal(helmOnly.dmg, 0);
  assert.equal(helmOnly.cd, 0);

  // Click same piece again -> unequip without spending gold
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 0, 300), 'unequipped');
  assert.equal(meta.gold, 5700);
  assert.deepEqual(
    getEquippedArmorSlots(meta.ownedPieces, 'paladin', meta.equippedPieces),
    Array(ARMOR_SLOT_COUNT).fill(0)
  );

  // Buy T1 weapon (slot 4) alone -> immediate weapon stat increase even with 1 piece worn
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 4, 300), 'bought');
  assert.equal(meta.gold, 5400);
  const t1WeaponOnly = computeMetaBonuses(meta, 'paladin');
  const expectedT1Wep = getWeaponTierBonus(1)!;
  assert.ok(Math.abs(t1WeaponOnly.dmg - expectedT1Wep.dmg) < 1e-6);
  assert.ok(Math.abs(t1WeaponOnly.cd - expectedT1Wep.cd) < 1e-6);

  // Re-equip T1 helm + buy T1 shoulders -> 2 set pieces trigger T1(2) bonus + T1 weapon bonus
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 0, 300), 'equipped');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 1, 300), 'bought');
  assert.equal(meta.gold, 5100);
  assert.equal(getEquippedSetCount(meta, 'paladin', 1), 2);
  const bonusWith2 = computeMetaBonuses(meta, 'paladin');
  assert.ok(Math.abs(bonusWith2.dmg - (0.12 + expectedT1Wep.dmg)) < 1e-6);
  assert.equal(bonusWith2.hp, 25);

  // Unequip T1 weapon -> worn set count stays 2, weapon bonus removed
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 4, 300), 'unequipped');
  assert.equal(getEquippedSetCount(meta, 'paladin', 1), 2);
  const bonusNoWep = computeMetaBonuses(meta, 'paladin');
  assert.ok(Math.abs(bonusNoWep.dmg - 0.12) < 1e-6);
  assert.equal(bonusNoWep.hp, 25);
  assert.equal(bonusNoWep.cd, 0);

  // Buy T1 Cloak (slot 6) & Ring 1 (slot 11) -> verifies extra slot direct stat bonuses
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 6, 300), 'bought');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 11, 300), 'bought');
  assert.equal(meta.gold, 4500);
  assert.equal(getEquippedSetCount(meta, 'paladin', 1), 3); // Head + Shoulders + Cloak (Ring excluded from set count)
  const withExtras = computeMetaBonuses(meta, 'paladin');
  const cloakBonus = getExtraSlotBonus(6, 1)!;
  const ring1Bonus = getExtraSlotBonus(11, 1)!;
  assert.equal(withExtras.armor, cloakBonus.armor);
  assert.ok(Math.abs(withExtras.spd - cloakBonus.spd!) < 1e-6);
  assert.ok(Math.abs(withExtras.dmg - (0.12 + ring1Bonus.dmg!)) < 1e-6);

  // Unequip extra pieces to keep subsequent T5 weapon check crisp
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 1, 300), 'unequipped');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 6, 300), 'unequipped');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 11, 300), 'unequipped');

  // Buy T5 weapon (slot 4) -> costs 1500g, grants immediate T5 weapon bonus (dmg/cd/area/leech)
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 5, 4, 1500), 'bought');
  assert.equal(meta.gold, 3000);
  assert.deepEqual(
    getEquippedArmorSlots(meta.ownedPieces, 'paladin', meta.equippedPieces),
    [1, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  );
  const t5WepBonus = computeMetaBonuses(meta, 'paladin');
  const expectedT5Wep = getWeaponTierBonus(5)!;
  assert.ok(Math.abs(t5WepBonus.dmg - expectedT5Wep.dmg) < 1e-6);
  assert.ok(Math.abs(t5WepBonus.cd - expectedT5Wep.cd) < 1e-6);
  assert.ok(Math.abs(t5WepBonus.area - expectedT5Wep.area) < 1e-6);
  assert.ok(Math.abs(t5WepBonus.leech - expectedT5Wep.leech) < 1e-6);

  // Clicking owned T1 weapon swaps slot 4 back to tier 1
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 1, 4, 300), 'equipped');
  assert.deepEqual(
    getEquippedArmorSlots(meta.ownedPieces, 'paladin', meta.equippedPieces),
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  );

  // Buy full 3pc T3 set -> verifies gold accounting and insufficient gold guard
  assert.equal(purchaseArmorPiece(meta, 'paladin_t3', 0, 900), true);
  assert.equal(purchaseArmorPiece(meta, 'paladin_t3', 1, 900), true);
  assert.equal(purchaseArmorPiece(meta, 'paladin_t3', 2, 900), true);
  assert.equal(meta.gold, 300);
  assert.equal(purchaseArmorPiece(meta, 'paladin_t3', 3, 900), false, 'insufficient gold for 4th T3 piece');

  // Verify exact insufficient gold check on unowned T2 helm (600g)
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'paladin', 2, 0, 600), 'insufficient_gold');
  assert.equal(meta.gold, 300);

  // Verify weapon bonus strictly escalates from T1 to T5
  for (let t = 1; t < 5; t++) {
    const cur = getWeaponTierBonus(t as 1 | 2 | 3 | 4)!;
    const nxt = getWeaponTierBonus((t + 1) as 2 | 3 | 4 | 5)!;
    assert.ok(nxt.dmg > cur.dmg, `T${t + 1} weapon DMG must beat T${t}`);
    assert.ok(nxt.cd > cur.cd, `T${t + 1} weapon CDR must beat T${t}`);
  }
});

test('completing a zone saves level, skills, passive upgrades, and lifetime class stats', () => {
  const meta = createDefaultMeta();
  meta.unlockedClasses.push('warrior');

  // Before any clear: only starter spell Rank 1 and no saved upgrades
  assert.deepEqual(getSavedClassSpells(meta, 'warrior'), { war_slam: 1 });
  assert.deepEqual(getSavedClassUpgrades(meta, 'warrior'), {});

  // Complete Forest of Elvym with learned skills and upgrades (including one-shot core_heal)
  saveClassBuildOnClear(
    meta,
    'warrior',
    'elwynn',
    7,
    { war_slam: 3, war_ww: 2, war_stormbolt: 1 },
    { core_dmg: 2, core_hp: 1, core_reg: 2, core_heal: 3 }
  );
  recordRunStats(meta, 'warrior', 320, 570);

  // Restore via JSON to verify serialization
  const restored = loadMetaFromRaw(JSON.stringify(meta));
  assert.equal(restored.classSavedLevels.warrior, 7);
  assert.deepEqual(getSavedClassSpells(restored, 'warrior'), {
    war_slam: 3,
    war_ww: 2,
    war_stormbolt: 1,
  });
  assert.deepEqual(getSavedClassUpgrades(restored, 'warrior'), {
    core_dmg: 2,
    core_hp: 1,
    core_reg: 2,
  });

  const stats = getClassStats(restored, 'warrior');
  assert.equal(stats.zonesCleared, 1);
  assert.equal(stats.runsCompleted, 1);
  assert.equal(stats.runsAttempted, 1);
  assert.equal(stats.bestLevel, 7);
  assert.equal(stats.totalKills, 320);
  assert.equal(stats.totalGoldEarned, 570);
  assert.equal(stats.lastClearedZoneId, 'elwynn');

  // Effective stats reflect saved upgrades (60% reduced values):
  // Human Warrior: base 78 + 9 = 87 + core_hp(11) = 98
  // dmg: 1 + 2 * 0.056 = 1.112
  // regen: 0.4 + 2 * 0.24 = 0.88
  const eff = computeClassEffectiveStats(restored, 'human', 'warrior');
  assert.equal(eff.maxHp, 98);
  assert.ok(Math.abs(eff.dmgMult - 1.112) < 1e-6);
  assert.ok(Math.abs(eff.regen - 0.88) < 1e-6);

  // Lower-rank subsequent clear never downgrades saved spells or level
  saveClassBuildOnClear(restored, 'warrior', 'westfall', 5, { war_slam: 1, war_shock: 2 }, { core_dmg: 1, core_arm: 1 });
  assert.equal(restored.classSavedLevels.warrior, 7);
  assert.deepEqual(getSavedClassSpells(restored, 'warrior'), {
    war_slam: 3,
    war_ww: 2,
    war_stormbolt: 1,
    war_shock: 2,
  });
  assert.deepEqual(getSavedClassUpgrades(restored, 'warrior'), {
    core_dmg: 2,
    core_hp: 1,
    core_reg: 2,
    core_arm: 1,
  });
  assert.equal(getClassStats(restored, 'warrior').zonesCleared, 2);
  assert.equal(getClassStats(restored, 'warrior').lastClearedZoneId, 'westfall');
});

test('save bundle export/import and mid-run snapshot sanitization work safely', () => {
  const meta = createDefaultMeta();
  meta.gold = 920;
  meta.unlockedClasses.push('paladin');
  meta.classSavedLevels.paladin = 4;

  const validRun = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'paladin',
    zoneId: 'westfall',
    time: 185,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 5,
    xp: 12,
    xpToNext: 22,
    kills: 140,
    nextTalentKillThreshold: 500,
    runGold: 140,
    goldRemainder: 0.4,
    hp: 999, // clamped to maxHp
    maxHp: 112,
    x: 42,
    y: -18,
    facing: -1,
    spellLevels: { pal_cs: 2, pal_cons: 1, invalid_spell: 9 },
    upgradeStacks: { core_dmg: 2, core_hp: 1 },
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.ok(validRun);
  assert.equal(validRun.hp, 112, 'hp clamped safely to maxHp');
  assert.deepEqual(validRun.spellLevels, { pal_cs: 2, pal_cons: 1 });

  // Invalid IDs rejected
  assert.equal(sanitizeSavedRun({ raceId: 'nope', classId: 'paladin', zoneId: 'westfall' }), null);

  // Wrapped bundle round-trip
  const bundleJson = serializeSaveBundle(meta, validRun);
  const parsed = parseSaveBundle(bundleJson);
  assert.ok(parsed);
  assert.equal(parsed.meta.gold, 920);
  assert.equal(parsed.savedRun?.zoneId, 'westfall');
  assert.equal(parsed.savedRun?.kills, 140);

  // Legacy raw MetaState JSON import still works
  const legacy = parseSaveBundle(JSON.stringify(meta));
  assert.ok(legacy);
  assert.equal(legacy.meta.gold, 920);
  assert.equal(legacy.savedRun, null);

  // Corrupt JSON rejected cleanly
  assert.equal(parseSaveBundle('{not valid json'), null);
});

test('level cap is 999 with safe clamping and finite scaling through level 999', () => {
  assert.equal(MAX_LEVEL, 999);
  assert.equal(clampLevel(0), 1);
  assert.equal(clampLevel(-5), 1);
  assert.equal(clampLevel(Number.NaN), 1);
  assert.equal(clampLevel(Number.POSITIVE_INFINITY), 1);
  assert.equal(clampLevel(42.9), 42);
  assert.equal(clampLevel(999), 999);
  assert.equal(clampLevel(1000), 999);
  assert.equal(clampLevel(99999), 999);

  const meta = createDefaultMeta();
  meta.classSavedLevels.warrior = 1500;
  assert.equal(getSavedClassLevel(meta, 'warrior'), 999);
  assert.equal(getClassStats(meta, 'warrior').bestLevel, 999);

  saveClassBuildOnClear(meta, 'paladin', 'elwynn', 2500, { pal_cs: 2 }, { core_dmg: 1 });
  assert.equal(meta.classSavedLevels.paladin, 999);
  assert.equal(getSavedClassLevel(meta, 'paladin'), 999);
  assert.equal(getClassStats(meta, 'paladin').bestLevel, 999);

  const clampedRun = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'elwynn',
    time: 120,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 1234,
    xp: 0,
    xpToNext: calculateXpToNext(999),
    kills: 500,
    nextTalentKillThreshold: 1000,
    runGold: 200,
    goldRemainder: 0,
    hp: 100,
    maxHp: 100,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.ok(clampedRun);
  assert.equal(clampedRun.level, 999);

  assert.equal(calculateXpToNext(1), 12);
  assert.equal(calculateBossHp(1), 2400);
  assert.equal(calculateXpToNext(1200), calculateXpToNext(999));
  assert.equal(calculateBossHp(1200), calculateBossHp(999));

  let prevXp = 0;
  let prevBossHp = 0;
  for (let lv = 1; lv <= MAX_LEVEL; lv++) {
    const xp = calculateXpToNext(lv);
    const bossHp = calculateBossHp(lv);
    assert.ok(Number.isFinite(xp) && Number.isSafeInteger(xp) && xp > prevXp, `XP curve invalid at lv ${lv}: ${xp}`);
    assert.ok(
      Number.isFinite(bossHp) && Number.isSafeInteger(bossHp) && bossHp > prevBossHp,
      `Boss HP curve invalid at lv ${lv}: ${bossHp}`
    );
    prevXp = xp;
    prevBossHp = bossHp;
  }
});

test('100-kill upgrade chest spawns on screen and persists in run snapshots', () => {
  assert.equal(CHEST_KILL_INTERVAL, 100);
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const [vw, vh] of [
    [1280, 720],
    [1920, 1080],
    [390, 844],
  ]) {
    for (let i = 0; i < 40; i++) {
      const px = (rng() - 0.5) * 4000;
      const py = (rng() - 0.5) * 4000;
      const pos = computeOnScreenChestPosition(px, py, vw, vh, rng);
      assert.ok(pos.x >= px - vw * 0.5 && pos.x <= px + vw * 0.5, 'chest X must be on screen');
      assert.ok(pos.y >= py - vh * 0.5 && pos.y <= py + vh * 0.5, 'chest Y must be on screen');
    }
  }

  const sanitized = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'elwynn',
    time: 200,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 5,
    xp: 0,
    xpToNext: 22,
    kills: 150,
    nextTalentKillThreshold: 500,
    nextChestKillThreshold: 200,
    chests: [
      { x: 120, y: -40 },
      { x: Number.NaN, y: 10 } as { x: number; y: number },
    ],
    runGold: 150,
    goldRemainder: 0,
    hp: 90,
    maxHp: 90,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.ok(sanitized);
  assert.equal(sanitized.nextChestKillThreshold, 200);
  assert.deepEqual(sanitized.chests, [{ x: 120, y: -40 }]);
});

test('computeClassStatBreakdown matches effective stats and separates gear, talents, and saved upgrades', () => {
  const meta = createDefaultMeta();
  meta.gold = 5000;
  meta.talentPoints = 2;
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_deep'), true);
  assert.equal(spendTalentPoint(meta, 'warrior', 'war_arms_deep'), true);
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'warrior', 1, 0, 300), 'bought');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'warrior', 1, 1, 300), 'bought');
  assert.equal(toggleOrPurchaseArmorPiece(meta, 'warrior', 1, 4, 300), 'bought');

  const savedUpgrades = { core_dmg: 2, core_hp: 1, core_arm: 2 };
  const breakdown = computeClassStatBreakdown(meta, 'human', 'warrior', savedUpgrades);
  const eff = computeClassEffectiveStats(meta, 'human', 'warrior', savedUpgrades);

  assert.deepEqual(breakdown.totals, eff);
  assert.ok(breakdown.talents.dmg > 0);
  assert.ok(breakdown.armorSet.hp === 25);
  assert.ok(breakdown.weapon.dmg > 0);
  assert.equal(breakdown.upgrades.hp, UPGRADE_VALUES.hp);
  assert.ok(Math.abs(breakdown.upgrades.armor - UPGRADE_VALUES.armor * 2) < 1e-6);
});

test('gamepad helper applies deadzones, left-stick movement, D-pad fallback, buttons, triggers, and 2D focus navigation', () => {
  const dead = applyStickDeadzone(0.05, -0.04, 0.18);
  assert.deepEqual(dead, { x: 0, y: 0, mag: 0 });

  const fullRight = applyStickDeadzone(1, 0, 0.18);
  assert.ok(Math.abs(fullRight.x - 1) < 1e-6);
  assert.ok(Math.abs(fullRight.mag - 1) < 1e-6);

  const gp = readGamepadInput({
    axes: [0.85, 0, 0, -1],
    buttons: Array.from({ length: 16 }, (_, i) => ({
      pressed: i === 0 || i === 2 || i === 3 || i === 4 || i === 5 || i === 8 || i === 9,
      value: i === 6 ? 0.9 : i === 7 ? 0.2 : 0,
    })),
  });
  assert.ok(gp.moveX > 0 && gp.moveX < 1, 'left stick scaled smoothly');
  assert.equal(gp.aimActive, true, 'right stick activates aim');
  assert.ok(Math.abs(gp.aimAngle - -Math.PI / 2) < 1e-6, 'right stick up aims straight up');
  assert.equal(gp.confirmPressed, true);
  assert.equal(gp.xPressed, true);
  assert.equal(gp.yPressed, true);
  assert.equal(gp.lbPressed, true);
  assert.equal(gp.rbPressed, true);
  assert.equal(gp.selectPressed, true);
  assert.equal(gp.startPressed, true);
  assert.equal(gp.ltPressed, true, 'analog left trigger > 0.5 counts as pressed');
  assert.equal(gp.rtPressed, false, 'analog right trigger <= 0.5 counts as released');
  assert.equal(gp.navRightPressed, true, 'strong left stick right sets navRightPressed');
  assert.equal(gp.navLeftPressed, false);

  const dpad = readGamepadInput({
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 14 || i === 12 })),
  });
  assert.ok(Math.abs(dpad.moveX - -Math.SQRT1_2) < 1e-6, 'diagonal D-pad moveX normalized');
  assert.ok(Math.abs(dpad.moveY - -Math.SQRT1_2) < 1e-6, 'diagonal D-pad moveY normalized');
  assert.equal(dpad.leftPressed, true);
  assert.equal(dpad.upPressed, true);
  assert.equal(dpad.navLeftPressed, true);
  assert.equal(dpad.navUpPressed, true);
  assert.equal(dpad.aimActive, false);

  // 2x2 grid spatial focus navigation
  const grid = [
    { left: 0, top: 0, right: 100, bottom: 50, width: 100, height: 50 }, // 0: top-left
    { left: 120, top: 0, right: 220, bottom: 50, width: 100, height: 50 }, // 1: top-right
    { left: 0, top: 70, right: 100, bottom: 120, width: 100, height: 50 }, // 2: bottom-left
    { left: 120, top: 70, right: 220, bottom: 120, width: 100, height: 50 }, // 3: bottom-right
  ];
  assert.equal(findNextFocusableIndex(grid, 0, 'right'), 1);
  assert.equal(findNextFocusableIndex(grid, 0, 'down'), 2);
  assert.equal(findNextFocusableIndex(grid, 3, 'left'), 2);
  assert.equal(findNextFocusableIndex(grid, 3, 'up'), 1);
  assert.equal(findNextFocusableIndex(grid, 0, 'left'), 0, 'edge clamps to current index');
  assert.equal(findNextFocusableIndex([], 0, 'down'), -1, 'empty list returns -1');
});

test('60% reduced upgrade cards, whole-number damage rounding, and crit rolling work accurately', () => {
  // Core upgrade card descriptions reflect exact 60% reduction (40% retained)
  const byId = Object.fromEntries(CORE_UPGRADES.map((u) => [u.id, u.desc]));
  assert.ok(byId.core_dmg.includes('+5.6%'));
  assert.ok(byId.core_cdr.includes('-3.6%'));
  assert.ok(byId.core_area.includes('+5.6%'));
  assert.ok(byId.core_spd.includes('+4%'));
  assert.ok(byId.core_hp.includes('+11 Max HP'));
  assert.ok(byId.core_arm.includes('+1.6 Armor'));
  assert.ok(byId.core_reg.includes('+0.24 HP/sec'));
  assert.ok(byId.core_leech.includes('+0.8%'));
  assert.ok(byId.core_mag.includes('+10.4%'));
  assert.ok(byId.core_heal.includes('22%'));

  // Spell rank up card reflects +9.6% (60% reduced from +24%)
  const spellPool = buildUpgradePool('warrior', { war_slam: 1 });
  const slamUpgrade = spellPool.find((c) => c.spellId === 'war_slam');
  assert.ok(slamUpgrade && slamUpgrade.desc.includes('+9.6%'));

  // Whole-number health-loss rounding eliminates decimals
  assert.equal(formatWholeDamage(20.556378989, 2), 21);
  assert.equal(formatWholeDamage(12.2, 2), 12);
  assert.equal(formatWholeDamage(-5, 2), 2);
  assert.equal(formatWholeDamage(Number.NaN, 4), 4);

  // Crit rolling
  const crit = rollCrit(100, 0.5, 1.65, () => 0.1);
  assert.equal(crit.isCrit, true);
  assert.equal(crit.damage, 165);
  const nonCrit = rollCrit(100, 0.5, 1.65, () => 0.9);
  assert.equal(nonCrit.isCrit, false);
  assert.equal(nonCrit.damage, 100);
});

test('pickUpgradeChoices never returns duplicate upgrades across RNGs, classes, and spell ranks', () => {
  // Duplicate detector catches two spell cards with different pool IDs but same spellId
  assert.equal(
    hasDuplicateUpgradeChoices([
      { id: 'cls_war_ww_0', name: 'Whirlwind Rank 2', desc: '+9.6%', icon: 'X', color: '#fff', isNewSkill: false, kind: 'spell', spellId: 'war_ww' },
      { id: 'cls_war_ww_2', name: 'Whirlwind Rank 2', desc: '+9.6%', icon: 'X', color: '#fff', isNewSkill: false, kind: 'spell', spellId: 'war_ww' },
      { id: 'core_dmg', name: 'Might', desc: '+5.6%', icon: 'X', color: '#fff', isNewSkill: false, kind: 'core' },
    ]),
    true
  );

  // Constant RNG (0 and 0.999999) still yields 3 unique choices without looping
  const constZero = pickUpgradeChoices('warrior', { war_ww: 1 }, () => 0);
  assert.equal(constZero.length, 3);
  assert.equal(hasDuplicateUpgradeChoices(constZero), false);

  const constHigh = pickUpgradeChoices('warrior', { war_ww: 1 }, () => 0.999999);
  assert.equal(constHigh.length, 3);
  assert.equal(hasDuplicateUpgradeChoices(constHigh), false);

  // 500 seeded trials across all 13 classes with mixed spell ranks
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 500; i++) {
    const cls = WOW_CLASSES[i % WOW_CLASSES.length];
    const spellLevels: Record<string, number> = {};
    if (i % 2 === 0) spellLevels[cls.spells[0].id] = 1;
    if (i % 3 === 0) spellLevels[cls.spells[1].id] = 2;
    const picks = pickUpgradeChoices(cls.id, spellLevels, rng);
    assert.equal(picks.length, 3, `${cls.name} trial ${i} must return 3 choices`);
    assert.equal(
      new Set(picks.map(getUpgradeDedupeKey)).size,
      3,
      `${cls.name} trial ${i} returned duplicate upgrade key`
    );
    assert.equal(
      new Set(picks.map((c) => c.name)).size,
      3,
      `${cls.name} trial ${i} returned duplicate upgrade name`
    );
    assert.equal(hasDuplicateUpgradeChoices(picks), false);
  }
});

test('commitRunRewardsToMeta commits rewards only on finish and sanitizeSavedRun handles runTalentPoints', () => {
  // Legacy snapshot without runTalentPoints defaults cleanly to 0
  const legacyRun = sanitizeSavedRun({
    version: 1,
    savedAt: 1000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'elwynn',
    time: 40,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 5,
    xp: 0,
    xpToNext: 50,
    kills: 500,
    nextTalentKillThreshold: 1000,
    runGold: 320,
    goldRemainder: 0,
    hp: 90,
    maxHp: 100,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 2 },
    upgradeStacks: { core_dmg: 1 },
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.ok(legacyRun);
  assert.equal(legacyRun.runTalentPoints, 0);

  // Valid runTalentPoints persists, negative/NaN sanitizes to 0
  const withTp = sanitizeSavedRun({ ...legacyRun, runTalentPoints: 3.9 });
  assert.equal(withTp?.runTalentPoints, 3);
  const badTp = sanitizeSavedRun({ ...legacyRun, runTalentPoints: -5 });
  assert.equal(badTp?.runTalentPoints, 0);

  // Victory commits gold, TP, run stats, level/skills/upgrades, and unlocks next zone
  const winMeta = createDefaultMeta();
  winMeta.gold = 120;
  winMeta.talentPoints = 2;
  const winResult = commitRunRewardsToMeta(winMeta, {
    classId: 'warrior',
    zoneId: 'elwynn',
    victory: true,
    level: 14,
    kills: 620,
    runGold: 870,
    runTalentPoints: 1,
    spellLevels: { war_slam: 4, war_ww: 2 },
    upgradeStacks: { core_dmg: 3 },
  });
  assert.equal(winResult.zoneUnlockedNext, true);
  assert.equal(winMeta.gold, 990);
  assert.equal(winMeta.talentPoints, 3);
  assert.equal(getSavedClassLevel(winMeta, 'warrior'), 14);
  assert.equal(getClassStats(winMeta, 'warrior').totalKills, 620);
  assert.equal(getClassStats(winMeta, 'warrior').totalGoldEarned, 870);
  assert.equal(getClassStats(winMeta, 'warrior').zonesCleared, 1);

  // Defeat commits gold, TP, and run stats, while keeping saved build & zones unchanged
  const lossMeta = createDefaultMeta();
  lossMeta.gold = 120;
  lossMeta.talentPoints = 2;
  const lossResult = commitRunRewardsToMeta(lossMeta, {
    classId: 'warrior',
    zoneId: 'elwynn',
    victory: false,
    level: 11,
    kills: 510,
    runGold: 410,
    runTalentPoints: 1,
    spellLevels: { war_slam: 3 },
    upgradeStacks: { core_dmg: 2 },
  });
  assert.equal(lossResult.zoneUnlockedNext, false);
  assert.equal(lossMeta.gold, 530);
  assert.equal(lossMeta.talentPoints, 3);
  assert.equal(getSavedClassLevel(lossMeta, 'warrior'), 1);
  assert.equal(lossMeta.unlockedZones.includes('westfall'), false);
  assert.equal(getClassStats(lossMeta, 'warrior').totalKills, 510);
  assert.equal(getClassStats(lossMeta, 'warrior').runsAttempted, 1);
  assert.equal(getClassStats(lossMeta, 'warrior').zonesCleared, 0);

  // Clamps negative/NaN run rewards safely
  const clampedMeta = createDefaultMeta();
  commitRunRewardsToMeta(clampedMeta, {
    classId: 'warrior',
    zoneId: 'elwynn',
    victory: false,
    level: 1,
    kills: 0,
    runGold: Number.NaN,
    runTalentPoints: -4,
    spellLevels: {},
    upgradeStacks: {},
  });
  assert.equal(clampedMeta.gold, 0);
  assert.equal(clampedMeta.talentPoints, 0);
});

test('getCompatibleRacesForClass and getCompatibleClassesForRace match canCombo symmetrically', () => {
  for (const cls of WOW_CLASSES) {
    const races = getCompatibleRacesForClass(cls.id);
    assert.ok(races.length >= 1, `${cls.name} must have at least 1 compatible race`);
    assert.equal(new Set(races.map((r) => r.id)).size, races.length);
    for (const r of races) {
      assert.equal(canCombo(r.id, cls.id), true);
    }
    for (const r of WOW_RACES) {
      assert.equal(
        races.some((x) => x.id === r.id),
        canCombo(r.id, cls.id)
      );
    }
  }
  for (const race of WOW_RACES) {
    const classes = getCompatibleClassesForRace(race.id);
    assert.ok(classes.length >= 1, `${race.name} must have at least 1 compatible class`);
    assert.equal(new Set(classes.map((c) => c.id)).size, classes.length);
    for (const c of WOW_CLASSES) {
      assert.equal(
        classes.some((x) => x.id === c.id),
        canCombo(race.id, c.id)
      );
    }
  }
  // Known restricted classes/races
  assert.deepEqual(
    getCompatibleRacesForClass('evoker').map((r) => r.id),
    ['dracthyr']
  );
  assert.equal(getCompatibleRacesForClass('demonhunter').some((r) => r.id === 'human'), false);
});

test('audio helpers throttle properly, map spell kinds, and sfx calls are safe without AudioContext', () => {
  assert.equal(canPlaySound(-Infinity, 100, 60), true);
  assert.equal(canPlaySound(100, 140, 60), false);
  assert.equal(canPlaySound(100, 160, 60), true);
  assert.equal(canPlaySound(100, 100, 0), true);

  assert.equal(getSpellSoundKind('cleave'), 'cleave');
  assert.equal(getSpellSoundKind('dash'), 'dash');
  assert.equal(getSpellSoundKind('nova'), 'nova');
  assert.equal(getSpellSoundKind('aoe'), 'aoe');
  assert.equal(getSpellSoundKind('beam'), 'beam');
  assert.equal(getSpellSoundKind('proj'), 'proj');
  assert.equal(getSpellSoundKind(undefined), 'proj');

  assert.doesNotThrow(() => {
    sfx.unlock();
    sfx.cast('cleave');
    sfx.cast('nova');
    sfx.hit();
    sfx.crit();
    sfx.playerHit();
    sfx.enemyKill();
    sfx.bossSlam();
    sfx.bossKill();
    sfx.pickup();
    sfx.upgradePick();
    sfx.chestSpawn();
    sfx.chestOpen();
    sfx.talentEarned();
    sfx.levelup();
    sfx.boss();
    sfx.telegraph();
    sfx.startRun();
    sfx.pause(true);
    sfx.pause(false);
    sfx.victory();
    sfx.defeat();
    sfx.purchase();
    sfx.equip(true);
    sfx.equip(false);
    sfx.talentLearn();
    sfx.talentReset();
    sfx.error();
    sfx.unlockFanfare();
    sfx.uiClick();
  });
});

test('music tracks, intensity scaling, track resolution, and pentatonic combos are valid', () => {
  assert.ok(Math.abs(midiToFreq(69) - 440) < 0.001);
  assert.ok(Math.abs(midiToFreq(81) - 880) < 0.001);

  assert.equal(resolveMusicTrack('title', false), 'menu');
  assert.equal(resolveMusicTrack('playing', false), 'battle');
  assert.equal(resolveMusicTrack('playing', true), 'boss');
  assert.equal(resolveMusicTrack('paused', false), 'battle');
  assert.equal(resolveMusicTrack('paused', true), 'boss');
  assert.equal(resolveMusicTrack('gameover', false), 'none');

  assert.equal(getBattleIntensity(10, 5, false), 1);
  assert.equal(getBattleIntensity(75, 10, false), 2);
  assert.equal(getBattleIntensity(10, 80, false), 2);
  assert.equal(getBattleIntensity(260, 100, false), 3);
  assert.equal(getBattleIntensity(20, 400, false), 3);
  assert.equal(getBattleIntensity(10, 10, true), 4);

  assert.ok(getPickupComboFreq(0) < getPickupComboFreq(3));
  assert.equal(getPickupComboFreq(99), getPickupComboFreq(7));

  for (const track of [MENU_TRACK, BATTLE_TRACK, BOSS_TRACK]) {
    assert.ok(track.bpm >= 80 && track.bpm <= 180);
    assert.equal(track.chords.length, track.bars);
    assert.equal(track.totalSteps, track.bars * track.stepsPerBar);
    assert.ok(track.melody.length >= 16);
    for (const n of [...track.melody, ...track.counter]) {
      assert.ok(n.step >= 0 && n.step < track.totalSteps, `${track.id} note step out of range`);
      assert.ok(n.midi >= 24 && n.midi <= 108, `${track.id} MIDI note out of range`);
      assert.ok(n.len >= 1, `${track.id} note length invalid`);
    }
  }

  assert.doesNotThrow(() => {
    sfx.setMusicVolume(0.6);
    sfx.setSfxVolume(0.9);
    sfx.setMusicTrack('menu');
    sfx.setMusicTrack('battle');
    sfx.setMusicIntensity(3);
    sfx.setMusicDuck(true);
    sfx.setMusicTrack('boss');
    sfx.setMusicDuck(false);
    sfx.setMusicTrack('none');
  });
});

test('zone entry countdown helpers and boosted attack/countdown SFX behave safely', () => {
  assert.equal(ZONE_COUNTDOWN_SEC, 10);
  assert.equal(getCountdownWholeSecond(10), 10);
  assert.equal(getCountdownWholeSecond(9.99), 10);
  assert.equal(getCountdownWholeSecond(9.0), 9);
  assert.equal(getCountdownWholeSecond(0.01), 1);
  assert.equal(getCountdownWholeSecond(0), 0);
  assert.equal(getCountdownWholeSecond(-3), 0);
  assert.equal(getCountdownWholeSecond(Number.NaN), 0);
  assert.equal(getCountdownWholeSecond(99), 10);

  assert.equal(getCountdownUrgency(10), 'ready');
  assert.equal(getCountdownUrgency(4), 'ready');
  assert.equal(getCountdownUrgency(3), 'final');
  assert.equal(getCountdownUrgency(1), 'final');
  assert.equal(getCountdownUrgency(0), 'fight');

  assert.doesNotThrow(() => {
    for (let s = 10; s >= 1; s--) {
      sfx.countdownTick(s);
    }
    sfx.cast('cleave', 'axe');
    sfx.cast('cleave', 'hammer');
    sfx.cast('cleave', 'dagger');
    sfx.cast('dash');
    sfx.cast('nova');
    sfx.cast('aoe');
    sfx.cast('beam');
    sfx.cast('proj');
    sfx.hit('melee', 'axe');
    sfx.hit('melee', 'hammer');
    sfx.hit('melee', 'dagger');
    sfx.hit('spell');
    sfx.crit('melee', 'axe');
    sfx.crit('melee', 'hammer');
    sfx.crit('spell');
    sfx.startRun();
  });
});

test('all 23 dungeons map 1-to-1 to zones and unlock strictly on linked zone completion', () => {
  assert.equal(WOW_DUNGEONS.length, 23);
  assert.equal(new Set(WOW_DUNGEONS.map((d) => d.id)).size, 23);
  assert.equal(new Set(WOW_DUNGEONS.map((d) => d.name)).size, 23);
  assert.equal(new Set(WOW_DUNGEONS.map((d) => d.requiredZoneId)).size, 23);

  const expectedPairs: [string, string][] = [
    ['Forest of Elvym', 'Mines of Fargodepths'],
    ["Tar'Duro", 'Chasm of Fire'],
    ['EastFall', 'The Deepmines'],
    ['The Desolate Barrens', 'Screaming Caverns'],
    ['Wood of Dusk', 'Grove of Twilight'],
    ['Vale of Ashen', 'Whitefathom Depths'],
    ["Vale of Choking'Thorns", "Gurub'Zool"],
    ['Burning Gorge', 'The Hold of Blackrocks'],
    ["Ris'Tana", "Farak'Zool"],
    ['Salathos', "Quiraj'Ahnn"],
    ['The Maelstrom Depths', 'The Center of Stone'],
    ['Crown of Ice', 'Pit of Ice'],
    ['Green Gem Forest', 'Temple of the Gem Dragon'],
    ["Summit of Lai 'Kun", 'Monastery of Shadow'],
    ["Amar'Sur", 'Court of Burning Suns'],
    ["Dazar'Zula", 'Queens Rest'],
    ["Dan'Gul's Portal", 'Tower of Hellfire'],
    ["Bos'Orii", "Vesh'Tazah"],
    ["Bastion's Keep", 'Ascending Spire'],
    ["Draxx'mal", 'Arena of Plague'],
    ['Wealding Arden', 'Da Other Realm'],
    ["Vampire's Lair", 'TransylNathria'],
    ['The Mavv', 'Tower of the Punished'],
  ];

  expectedPairs.forEach(([zoneName, dungeonName], i) => {
    const z = WOW_ZONES[i];
    const d = WOW_DUNGEONS[i];
    assert.equal(z.name, zoneName);
    assert.equal(d.name, dungeonName);
    assert.equal(d.isDungeon, true);
    assert.equal(d.requiredZoneId, z.id);
    assert.equal(getDungeonForZone(z.id)?.id, d.id);
    assert.equal(getRequiredZoneForDungeon(d.id)?.id, z.id);
    assert.equal(d.npcs.length, 5, `${d.name} must have 5 NPCs`);
    assert.ok(d.boss.length > 0, `${d.name} must have a boss`);
    assert.ok(ZONE_THEMES[d.id], `${d.name} must have a terrain theme`);
    assert.ok(ATMOSPHERE_CONFIG[d.id], `${d.name} must have atmosphere config`);
  });

  // Fresh save: zero dungeons unlocked
  const meta = createDefaultMeta();
  assert.equal(WOW_DUNGEONS.some((d) => isZoneUnlocked(meta, d.id)), false);

  // Defeat in Forest of Elvym does NOT unlock Mines of Fargodepths
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'elwynn',
    victory: false,
    level: 4,
    kills: 80,
    runGold: 80,
    runTalentPoints: 0,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
  });
  assert.equal(isZoneUnlocked(meta, 'dungeon_fargodeep'), false);

  // Clearing Forest of Elvym unlocks Mines of Fargodepths AND Tar'Duro, NOT Chasm of Fire
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'elwynn',
    victory: true,
    level: 8,
    kills: 400,
    runGold: 650,
    runTalentPoints: 0,
    spellLevels: { war_slam: 2 },
    upgradeStacks: {},
  });
  assert.equal(isZoneCleared(meta, 'elwynn'), true);
  assert.equal(isZoneUnlocked(meta, 'dungeon_fargodeep'), true);
  assert.equal(isZoneUnlocked(meta, 'durotar'), true);
  assert.equal(isZoneUnlocked(meta, 'dungeon_ragefire'), false);

  // Clearing Mines of Fargodepths does NOT unlock EastFall or Chasm of Fire
  const dRes = commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    victory: true,
    level: 10,
    kills: 350,
    runGold: 600,
    runTalentPoints: 0,
    spellLevels: { war_slam: 3 },
    upgradeStacks: {},
  });
  assert.equal(dRes.zoneUnlockedNext, false);
  assert.equal(isZoneCleared(meta, 'dungeon_fargodeep'), true);
  assert.equal(isZoneUnlocked(meta, 'westfall'), false);
  assert.equal(isZoneUnlocked(meta, 'dungeon_ragefire'), false);

  // Final zone The Mavv unlocks Tower of the Punished
  meta.unlockedZones.push('themaw');
  assert.equal(isZoneUnlocked(meta, 'dungeon_torghast'), false);
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'themaw',
    victory: true,
    level: 20,
    kills: 500,
    runGold: 750,
    runTalentPoints: 1,
    spellLevels: { war_slam: 4 },
    upgradeStacks: {},
  });
  assert.equal(isZoneUnlocked(meta, 'dungeon_torghast'), true);

  // Backward compatibility: pre-patch save without clearedZones derives cleared Forest of Elvym from unlocked Tar'Duro
  const prePatch = loadMetaFromRaw(
    JSON.stringify({ unlockedZones: ['elwynn', 'durotar'] })
  );
  assert.equal(isZoneCleared(prePatch, 'elwynn'), true);
  assert.equal(isZoneUnlocked(prePatch, 'dungeon_fargodeep'), true);
  assert.equal(isZoneUnlocked(prePatch, 'dungeon_ragefire'), false);

  // Saved run snapshot accepts dungeon IDs cleanly
  const dungeonSave = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    time: 90,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 6,
    xp: 0,
    xpToNext: 30,
    kills: 110,
    nextTalentKillThreshold: 500,
    runGold: 110,
    goldRemainder: 0,
    hp: 90,
    maxHp: 90,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.equal(dungeonSave?.zoneId, 'dungeon_fargodeep');
});

test('dungeon XP shards grant 50% more XP than zone XP shards and use distinct visuals', () => {
  assert.equal(getXpShardKind(false), 'zone');
  assert.equal(getXpShardKind(true), 'dungeon');

  const zoneNormal = getXpShardValue(false, false);
  const dungeonNormal = getXpShardValue(true, false);
  assert.equal(zoneNormal, 2.5);
  assert.equal(dungeonNormal, 3.75);
  assert.equal(dungeonNormal, zoneNormal * 1.5);

  const zoneBoss = getXpShardValue(false, true);
  const dungeonBoss = getXpShardValue(true, true);
  assert.equal(zoneBoss, 20);
  assert.equal(dungeonBoss, 30);
  assert.equal(dungeonBoss, zoneBoss * 1.5);

  const zoneStyle = getXpShardStyle('zone');
  const dungeonStyle = getXpShardStyle('dungeon');
  assert.equal(zoneStyle.label, 'Zone XP Shard');
  assert.equal(dungeonStyle.label, 'Dungeon XP Shard');
  assert.notEqual(zoneStyle.core, dungeonStyle.core);
  assert.notEqual(zoneStyle.burst, dungeonStyle.burst);
  assert.ok(dungeonStyle.glowRadius > zoneStyle.glowRadius);
  assert.ok(dungeonStyle.halfH > zoneStyle.halfH);
  assert.ok(dungeonStyle.rim);
  assert.equal(zoneStyle.rim, undefined);
});

test('heroic dungeon mode requires normal clear, doubles enemy stats, drops red 2x dungeon XP shards, and keeps gold unchanged', () => {
  const meta = createDefaultMeta();
  meta.clearedZones = ['elwynn'];

  // Dungeon is unlocked, but Heroic is locked until Normal is completed
  assert.equal(isZoneUnlocked(meta, 'dungeon_fargodeep'), true);
  assert.equal(isDungeonHeroicUnlocked(meta, 'dungeon_fargodeep'), false);
  assert.equal(isDungeonHeroicCleared(meta, 'dungeon_fargodeep'), false);
  assert.equal(resolveDungeonDifficulty(meta, 'dungeon_fargodeep', 'heroic'), 'normal');

  // Defeat on Normal does not unlock Heroic
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    victory: false,
    level: 8,
    kills: 150,
    runGold: 150,
    runTalentPoints: 0,
    spellLevels: { war_slam: 2 },
    upgradeStacks: {},
    dungeonDifficulty: 'normal',
  });
  assert.equal(isDungeonHeroicUnlocked(meta, 'dungeon_fargodeep'), false);

  // Victory on Normal unlocks Heroic for this dungeon only, awards exact runGold
  const goldBefore = meta.gold;
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    victory: true,
    level: 10,
    kills: 300,
    runGold: 550,
    runTalentPoints: 0,
    spellLevels: { war_slam: 3 },
    upgradeStacks: {},
    dungeonDifficulty: 'normal',
  });
  assert.equal(meta.gold, goldBefore + 550);
  assert.equal(isDungeonHeroicUnlocked(meta, 'dungeon_fargodeep'), true);
  assert.equal(isDungeonHeroicCleared(meta, 'dungeon_fargodeep'), false);
  assert.equal(isDungeonHeroicUnlocked(meta, 'dungeon_deadmines'), false);
  assert.equal(resolveDungeonDifficulty(meta, 'dungeon_fargodeep', 'heroic'), 'heroic');
  assert.equal(resolveDungeonDifficulty(meta, 'elwynn', 'heroic'), 'normal');

  // Enemy stat multiplier: 2x on Heroic dungeons only
  assert.equal(getEnemyStatMultiplier(false, 'normal'), 1);
  assert.equal(getEnemyStatMultiplier(false, 'heroic'), 1);
  assert.equal(getEnemyStatMultiplier(true, 'normal'), 1);
  assert.equal(getEnemyStatMultiplier(true, 'heroic'), 2);

  // Dungeon Heroic XP Shards: +150% compared to Zone XP (2.5x Zone XP), glowing red
  assert.equal(getXpShardKind(true, 'heroic'), 'dungeon_heroic');
  assert.equal(getXpShardValue(true, false, 'heroic'), getXpShardValue(false, false) * 2.5);
  assert.equal(getXpShardValue(true, true, 'heroic'), getXpShardValue(false, true) * 2.5);
  assert.equal(getXpShardValue(true, false, 'normal'), 3.75);
  assert.equal(getXpShardValue(true, false, 'heroic'), 6.25);
  assert.equal(getXpShardValue(true, true, 'heroic'), 50);

  const heroicStyle = getXpShardStyle('dungeon_heroic');
  assert.equal(heroicStyle.label, 'Dungeon Heroic XP Shard');
  assert.equal(heroicStyle.core, '#ef4444');
  assert.ok(heroicStyle.glow.includes('239,68,68'));
  assert.ok(heroicStyle.glowRadius > getXpShardStyle('dungeon').glowRadius);

  // Completing Heroic records clearedHeroicDungeons and does NOT double gold
  const goldBeforeHeroic = meta.gold;
  commitRunRewardsToMeta(meta, {
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    victory: true,
    level: 14,
    kills: 400,
    runGold: 650,
    runTalentPoints: 0,
    spellLevels: { war_slam: 4 },
    upgradeStacks: {},
    dungeonDifficulty: 'heroic',
  });
  assert.equal(meta.gold, goldBeforeHeroic + 650);
  assert.equal(isDungeonHeroicCleared(meta, 'dungeon_fargodeep'), true);

  // Saved run snapshot preserves dungeonDifficulty
  const heroicSnapshot = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    dungeonDifficulty: 'heroic',
    time: 120,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 9,
    xp: 0,
    xpToNext: 45,
    kills: 150,
    nextTalentKillThreshold: 500,
    runGold: 150,
    goldRemainder: 0,
    hp: 90,
    maxHp: 90,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.equal(heroicSnapshot?.dungeonDifficulty, 'heroic');

  // Corrupt/missing dungeonDifficulty defaults to normal
  const normalSnapshot = sanitizeSavedRun({
    version: 1,
    savedAt: 1700000000000,
    raceId: 'human',
    classId: 'warrior',
    zoneId: 'dungeon_fargodeep',
    dungeonDifficulty: 'mythic',
    time: 10,
    zoneDuration: 600,
    bossSpawned: false,
    bossDefeated: false,
    zoneUnlockedNext: false,
    level: 1,
    xp: 0,
    xpToNext: 12,
    kills: 5,
    nextTalentKillThreshold: 500,
    runGold: 5,
    goldRemainder: 0,
    hp: 90,
    maxHp: 90,
    x: 0,
    y: 0,
    facing: 1,
    spellLevels: { war_slam: 1 },
    upgradeStacks: {},
    pendingLevelUps: 0,
    upgradeChoices: [],
  });
  assert.equal(normalSnapshot?.dungeonDifficulty, 'normal');
});

test('BETA unlock helper is disabled by default and detects beta-unlocked saves accurately', () => {
  assert.equal(BETA_UNLOCK_ALL, false);
  const base = createDefaultMeta();
  assert.equal(isBetaUnlockedSave(base), false);
  base.gold = 250;
  base.talentPoints = 2;
  base.classSavedLevels.mage = 42;

  const unlocked = applyBetaUnlocks(base);
  assert.equal(isBetaUnlockedSave(unlocked), true);
  assert.equal(unlocked.unlockedClasses.length, WOW_CLASSES.length);
  assert.equal(unlocked.unlockedRaces.length, WOW_RACES.length);
  assert.equal(unlocked.unlockedZones.length, WOW_ZONES.length);
  assert.ok(unlocked.gold >= 99999);
  assert.ok(unlocked.talentPoints >= 100);
  assert.equal(unlocked.classSavedLevels.mage, 42);

  for (const d of WOW_DUNGEONS) {
    assert.equal(isZoneUnlocked(unlocked, d.id), true);
    assert.equal(isDungeonHeroicUnlocked(unlocked, d.id), true);
  }
  for (const c of WOW_CLASSES) {
    assert.ok(unlocked.classSavedLevels[c.id] >= 1);
    for (let t = 1; t <= 5; t++) {
      assert.deepEqual(
        unlocked.ownedPieces[`${c.id}_t${t}`],
        Array.from({ length: ARMOR_SLOT_COUNT }, (_, i) => i)
      );
    }
  }
});

test('4-direction cardinal facing helpers map angles, hysteresis, run frames, and weapon mounts cleanly', () => {
  assert.equal(angleToCardinalDir(0), 'right');
  assert.equal(angleToCardinalDir(Math.PI * 0.5), 'down');
  assert.equal(angleToCardinalDir(Math.PI), 'left');
  assert.equal(angleToCardinalDir(-Math.PI * 0.5), 'up');

  // Hysteresis prevents diagonal jitter when moving slightly across 45 degrees
  assert.equal(angleToCardinalDir(Math.PI * 0.25 + 0.05, 'right'), 'right');
  assert.equal(angleToCardinalDir(Math.PI * 0.25 + 0.05, 'down'), 'down');
  assert.equal(vectorToCardinalDir(0, 0, 'up'), 'up');
  assert.equal(vectorToCardinalDir(-1, 0, 'down'), 'left');
  assert.equal(vectorToCardinalDir(0, -1, 'right'), 'up');

  assert.equal(cardinalDirToAngle('right'), 0);
  assert.equal(cardinalDirToAngle('down'), Math.PI * 0.5);
  assert.equal(cardinalDirToAngle('left'), Math.PI);
  assert.equal(cardinalDirToAngle('up'), -Math.PI * 0.5);

  const size = 56;
  assert.ok(getWeaponMountOffset('right', size).x > 0);
  assert.ok(getWeaponMountOffset('left', size).x < 0);
  assert.ok(getWeaponMountOffset('up', size).y < 0);
  assert.ok(getWeaponMountOffset('down', size).y > 0);

  assert.equal(getRunFrame(100, false), 0);
  assert.equal(getRunFrame(0, true), 0);
  assert.equal(getRunFrame(11, true), 1);
  assert.equal(getRunFrame(22, true), 2);
  assert.equal(getRunFrame(33, true), 3);
  assert.equal(getRunFrame(44, true), 0);

  assert.equal(getAttackPoseFromTimer(0, 0.24), 0);
  assert.equal(getAttackPoseFromTimer(0.22, 0.24), 1);
  assert.equal(getAttackPoseFromTimer(0.08, 0.24), 2);
});

test('all 13 classes have unique color identities, motifs, and spell palettes', () => {
  assert.equal(Object.keys(CLASS_EFFECT_THEMES).length, WOW_CLASSES.length);

  const motifs = new Set<string>();
  const expectedPrimary: Record<string, string> = {
    warrior: '#c8a070',      // Light Brown
    paladin: '#facc15',      // Yellow (Light)
    hunter: '#22c55e',       // Green
    rogue: '#b91c1c',        // Blood Red
    priest: '#f8fafc',       // White
    deathknight: '#ff1e42',  // Neon Red (+ Frost #38bdf8 & Unholy Green #39ff14)
    shaman: '#1d4ed8',       // Dark Blue (Electric)
    mage: '#a855f7',         // Arcane
    warlock: '#7e22ce',      // Purple
    monk: '#2dd4bf',         // Aquamarine
    druid: '#f97316',        // Orange (+ Green #22c55e leaves)
    demonhunter: '#7c3aed',  // Dark Purple Neon
    evoker: '#090b10',       // Black Neon (+ Cyan #00f5ff)
  };

  for (const cls of WOW_CLASSES) {
    const theme = getClassEffectTheme(cls.id);
    assert.equal(theme.classId, cls.id, `${cls.name} theme matches id`);
    assert.equal(theme.primary, expectedPrimary[cls.id], `${cls.name} primary matches requested color`);
    assert.equal(cls.color, expectedPrimary[cls.id], `${cls.name} WOW_CLASSES color matches theme`);
    assert.ok(!motifs.has(theme.motif), `${cls.name} motif "${theme.motif}" must be unique`);
    motifs.add(theme.motif);
    assert.ok(theme.palette.length >= 4, `${cls.name} palette has rich variety`);
    assert.ok(theme.palette.includes(pickThemeParticleColor(cls.id, 0)));
    assert.ok(theme.palette.includes(pickThemeParticleColor(cls.id, 3)));
  }

  // Verify multi-color signature motifs
  assert.ok(getClassEffectTheme('deathknight').palette.includes('#38bdf8'), 'Unholy Paladin includes Frost');
  assert.ok(getClassEffectTheme('deathknight').palette.includes('#ff1e42'), 'Unholy Paladin includes Neon Red');
  assert.ok(getClassEffectTheme('deathknight').palette.includes('#39ff14'), 'Unholy Paladin includes Unholy Green');
  assert.ok(getClassEffectTheme('druid').palette.includes('#f97316'), 'Nature Mage includes Orange');
  assert.ok(getClassEffectTheme('druid').palette.includes('#22c55e'), 'Nature Mage includes Green');
  assert.ok(getClassEffectTheme('druid').particleGravity > 0, 'Nature Mage leaves fall downward');
  assert.equal(getClassEffectTheme('shaman').motif, 'electric', 'Shaman uses electric lightning motif');
  assert.ok(getClassEffectTheme('evoker').palette.includes('#00f5ff'), 'Enoker Magi includes neon rim');
});

test('no class spell uses teleporting dash movement', () => {
  const dashSpells = WOW_CLASSES.flatMap((c) =>
    c.spells.filter((s) => s.kind === 'dash').map((s) => `${c.name}: ${s.name}`)
  );
  assert.deepEqual(dashSpells, [], `Expected zero teleporting dash spells, found: ${dashSpells.join(', ')}`);

  const findSpell = (classId: string, spellId: string) =>
    getClassById(classId).spells.find((s) => s.id === spellId);

  assert.equal(findSpell('monk', 'monk_roll')?.kind, 'proj', 'Chi Torpedo fires a piercing projectile');
  assert.equal(findSpell('demonhunter', 'dh_felrush')?.kind, 'beam', 'Fel Rush projects a forward wave');
  assert.equal(findSpell('rogue', 'rog_shadow')?.kind, 'cleave', 'Shadowstrike performs a wide forward slash');
  assert.equal(findSpell('druid', 'dru_feral')?.kind, 'nova', 'Feral Lunge erupts a leaf shockwave');
  assert.equal(findSpell('evoker', 'evo_deep')?.kind, 'beam', 'Deep Breath exhales a void breath beam');
});



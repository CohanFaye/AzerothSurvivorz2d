import { MetaBonuses, TalentDef, TalentSpecDef } from './types';

interface RawNode {
  id: string;
  name: string;
  icon: string;
  desc: string;
  max: number;
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
  req?: string;
  reqAny?: string[];
  requiresSpecPts?: number;
  effects: Partial<MetaBonuses>;
}

function makeSpec(
  id: string,
  name: string,
  color: string,
  tagline: string,
  nodes: [RawNode, RawNode, RawNode, RawNode, RawNode]
): TalentSpecDef {
  const mapped: TalentDef[] = nodes.map((n) => ({
    ...n,
    spec: name,
  }));
  return { id, name, color, tagline, nodes: mapped };
}

function n0L(
  id: string,
  name: string,
  icon: string,
  desc: string,
  effects: Partial<MetaBonuses>
): RawNode {
  return { id, name, icon, desc, max: 2, row: 0, col: 0, requiresSpecPts: 0, effects };
}

function n0R(
  id: string,
  name: string,
  icon: string,
  desc: string,
  effects: Partial<MetaBonuses>
): RawNode {
  return { id, name, icon, desc, max: 2, row: 0, col: 2, requiresSpecPts: 0, effects };
}

function n1L(
  id: string,
  name: string,
  icon: string,
  desc: string,
  req: string,
  effects: Partial<MetaBonuses>
): RawNode {
  return { id, name, icon, desc, max: 2, row: 1, col: 0, req, requiresSpecPts: 2, effects };
}

function n1R(
  id: string,
  name: string,
  icon: string,
  desc: string,
  req: string,
  effects: Partial<MetaBonuses>
): RawNode {
  return { id, name, icon, desc, max: 2, row: 1, col: 2, req, requiresSpecPts: 2, effects };
}

function cap(
  id: string,
  name: string,
  icon: string,
  desc: string,
  reqAny: [string, string],
  effects: Partial<MetaBonuses>
): RawNode {
  return { id, name, icon, desc, max: 1, row: 2, col: 1, reqAny, requiresSpecPts: 4, effects };
}

/**
 * Authentic World of Warcraft specialization talent trees for all 13 classes.
 * Demon Hunter has 2 specs (Havoc, Vengeance); Druid has 4 specs (Balance, Feral,
 * Guardian, Restoration); all other classes have their 3 classic specs.
 *
 * Every spec forms a 3-tier branching tree:
 *   Row 0 (0 pts):  2 starter nodes (max 2 each)
 *   Row 1 (2 pts):  2 mid-tier nodes requiring their Row 0 parent (max 2 each)
 *   Row 2 (4 pts):  1 keystone capstone requiring either Row 1 branch (max 1)
 */
export const CLASS_TALENT_TREES: Record<string, TalentSpecDef[]> = {
  warrior: [
    makeSpec('arms', 'Arms', '#e0a96d', 'Measured Strikes & Cleave', [
      n0L('war_arms_deep', 'Deep Wounds', 'swords', 'Bleed gashes carve deeper with every swing.', { dmg: 0.06 }),
      n0R('war_arms_sweeping', 'Sweeping Strikes', 'wind', 'Broad arcs reach additional foes nearby.', { area: 0.07 }),
      n1L('war_arms_mortal', 'Mortal Wounds', 'flame', 'Sharpened execution crushes resilient elites.', 'war_arms_deep', { dmg: 0.08, cd: 0.03 }),
      n1R('war_arms_tactician', 'Tactician', 'zap', 'Keen battlefield timing accelerates cooldowns.', 'war_arms_sweeping', { cd: 0.05, area: 0.05 }),
      cap('war_arms_colossus', 'Colossus Smash', 'crown', 'Shatter armor plates to amplify every blow.', ['war_arms_mortal', 'war_arms_tactician'], { dmg: 0.16, area: 0.12 }),
    ]),
    makeSpec('fury', 'Fury', '#f87171', 'Relentless Speed & Bloodlust', [
      n0L('war_fury_enrage', 'Enrage', 'flame', 'Burning rage speeds every weapon swing.', { cd: 0.05 }),
      n0R('war_fury_bloodthirst', 'Bloodthirst', 'heart', 'Vicious strikes mend wounds in battle.', { leech: 0.012 }),
      n1L('war_fury_frenzy', 'Warpaint', 'shield', 'War-paint fury boosts pace and toughness.', 'war_fury_enrage', { spd: 0.06, armor: 2 }),
      n1R('war_fury_rampage', 'Rampage', 'swords', 'Savage flurry drains vitality from crowds.', 'war_fury_bloodthirst', { dmg: 0.07, leech: 0.01 }),
      cap('war_fury_reckless', 'Recklessness', 'crown', 'Unbridled fury unleashes relentless devastation.', ['war_fury_frenzy', 'war_fury_rampage'], { dmg: 0.12, cd: 0.08, leech: 0.018 }),
    ]),
    makeSpec('protection', 'Protection', '#60a5fa', 'Unbreakable Vanguard', [
      n0L('war_prot_toughness', 'Toughness', 'shield', 'Reinforced plate raises vitality and mitigation.', { hp: 18, armor: 2 }),
      n0R('war_prot_thunder', 'Thunderstruck', 'zap', 'Shockwaves thunder across wider ground.', { area: 0.07 }),
      n1L('war_prot_secondwind', 'Second Wind', 'heart', 'Iron grit restores health amidst the fray.', 'war_prot_toughness', { regen: 0.45, hp: 14 }),
      n1R('war_prot_unstoppable', 'Unstoppable Force', 'swords', 'Heavy slams punish foes faster and harder.', 'war_prot_thunder', { dmg: 0.06, cd: 0.04 }),
      cap('war_prot_avatar', 'Avatar', 'crown', 'Become an unstoppable titan of steel and resolve.', ['war_prot_secondwind', 'war_prot_unstoppable'], { hp: 40, armor: 5, dmg: 0.1 }),
    ]),
  ],

  paladin: [
    makeSpec('holy', 'Holy', '#fde047', 'Light of the Silver Hand', [
      n0L('pal_holy_infusion', 'Infusion of Light', 'sun', 'Radiant power accelerates holy casting.', { cd: 0.05 }),
      n0R('pal_holy_protector', 'Light of the Protector', 'heart', 'Sacred warmth mends battle wounds steadily.', { regen: 0.45 }),
      n1L('pal_holy_prism', 'Holy Prism', 'sparkles', 'Refracted brilliance expands spell reach.', 'pal_holy_infusion', { area: 0.08, dmg: 0.04 }),
      n1R('pal_holy_faith', 'Beacon of Faith', 'shield', 'Blessed wards fortify health and recovery.', 'pal_holy_protector', { hp: 20, regen: 0.35 }),
      cap('pal_holy_avenging', 'Avenging Wrath', 'crown', 'Spread golden wings of cleansing radiance.', ['pal_holy_prism', 'pal_holy_faith'], { dmg: 0.12, cd: 0.08, regen: 0.7 }),
    ]),
    makeSpec('protection', 'Protection', '#38bdf8', 'Shield of the Righteous', [
      n0L('pal_prot_ardent', 'Ardent Defender', 'shield', 'Devotion tempers steel against lethal blows.', { armor: 3, hp: 14 }),
      n0R('pal_prot_grand', 'Grand Crusader', 'hammer', 'Blessed parries sharpen counterstrikes.', { dmg: 0.05, cd: 0.03 }),
      n1L('pal_prot_consecrate', 'Consecrated Ground', 'sun', 'Sanctified earth burns wider swathes of foes.', 'pal_prot_ardent', { area: 0.08, regen: 0.3 }),
      n1R('pal_prot_firstav', 'First Avenger', 'zap', 'Ricocheting shields strike with lethal force.', 'pal_prot_grand', { dmg: 0.07, armor: 2 }),
      cap('pal_prot_guardian', 'Guardian of Ancient Kings', 'crown', 'A golden sentinel shields you from harm.', ['pal_prot_consecrate', 'pal_prot_firstav'], { hp: 38, armor: 6, area: 0.1 }),
    ]),
    makeSpec('retribution', 'Retribution', '#f472b6', 'Judgment & Crusade', [
      n0L('pal_ret_blade', 'Blade of Wrath', 'swords', 'Seared steel empowers righteous blows.', { dmg: 0.07 }),
      n0R('pal_ret_verdict', 'Tempest of the Lightbringer', 'sparkles', 'Divine storms sweep outward further.', { area: 0.08 }),
      n1L('pal_ret_zeal', 'Zeal', 'flame', 'Fervor hastens swings and movement.', 'pal_ret_blade', { cd: 0.04, spd: 0.05 }),
      n1R('pal_ret_healing', 'Selfless Healer', 'heart', 'Zealous strikes siphon holy warmth.', 'pal_ret_verdict', { leech: 0.012, dmg: 0.04 }),
      cap('pal_ret_crusade', 'Crusade', 'crown', 'Deliver swift, unrelenting judgment to darkness.', ['pal_ret_zeal', 'pal_ret_healing'], { dmg: 0.16, cd: 0.07 }),
    ]),
  ],

  deathknight: [
    makeSpec('blood', 'Blood', '#e11d48', 'Vampiric Runecraft', [
      n0L('dk_blood_heart', 'Heartbreaker', 'heart', 'Crimson strikes drain life from every enemy.', { leech: 0.014 }),
      n0R('dk_blood_bone', 'Bone Shield', 'shield', 'Orbiting marrow plates absorb incoming blows.', { armor: 3, hp: 14 }),
      n1L('dk_blood_redthirst', 'Red Thirst', 'flame', 'Sated hunger quickens vampiric cooldowns.', 'dk_blood_heart', { cd: 0.05, leech: 0.008 }),
      n1R('dk_blood_ossuary', 'Ossuary', 'skull', 'Hardened marrow bolsters maximum vitality.', 'dk_blood_bone', { hp: 24, armor: 2 }),
      cap('dk_blood_vamp', 'Vampiric Blood', 'crown', 'Surge with stolen vitality across the battlefield.', ['dk_blood_redthirst', 'dk_blood_ossuary'], { hp: 36, leech: 0.025, regen: 0.5 }),
    ]),
    makeSpec('frost', 'Frost', '#38bdf8', 'Glacial Brutality', [
      n0L('dk_frost_icy', 'Icy Talons', 'snowflake', 'Chilled blades strike with biting speed.', { cd: 0.05 }),
      n0R('dk_frost_killing', 'Killing Machine', 'swords', 'Merciless precision powers shattering hits.', { dmg: 0.07 }),
      n1L('dk_frost_gathering', 'Gathering Storm', 'wind', 'Blizzards expand as you cleave forward.', 'dk_frost_icy', { area: 0.09, spd: 0.04 }),
      n1R('dk_frost_oblit', 'Obliteration', 'zap', 'Runeforged frost wrecks clustered enemies.', 'dk_frost_killing', { dmg: 0.08, area: 0.04 }),
      cap('dk_frost_pillar', 'Pillar of Frost', 'crown', 'Call forth icy might to shatter every foe.', ['dk_frost_gathering', 'dk_frost_oblit'], { dmg: 0.16, area: 0.12 }),
    ]),
    makeSpec('unholy', 'Unholy', '#4ade80', 'Plagues & Decay', [
      n0L('dk_unholy_virulent', 'Virulent Plague', 'skull', 'Spreading blight rots enemies across wider ground.', { area: 0.08 }),
      n0R('dk_unholy_fester', 'Festering Might', 'flame', 'Necrotic force deepens every wound.', { dmg: 0.06 }),
      n1L('dk_unholy_unholy', 'Unholy Blight', 'sparkles', 'Pestilent miasma lingers and accelerates decay.', 'dk_unholy_virulent', { cd: 0.04, dmg: 0.05 }),
      n1R('dk_unholy_death', 'Death Pact', 'heart', 'Dark pacts restore vitality with each kill.', 'dk_unholy_fester', { regen: 0.4, leech: 0.01 }),
      cap('dk_unholy_army', 'Apocalypse', 'crown', 'Unleash a catastrophic wave of ruin and blight.', ['dk_unholy_unholy', 'dk_unholy_death'], { dmg: 0.14, cd: 0.07, area: 0.1 }),
    ]),
  ],

  demonhunter: [
    makeSpec('havoc', 'Havoc', '#c084fc', 'Fel Fury & Velocity', [
      n0L('dh_havoc_chaos', 'Chaos Theory', 'flame', 'Warglaives slice with razor-sharp fel force.', { dmg: 0.07 }),
      n0R('dh_havoc_fel', 'Fel Rush Mastery', 'wind', 'Blinding agility sweeps you past danger.', { spd: 0.07 }),
      n1L('dh_havoc_momentum', 'Momentum', 'zap', 'Relentless dashes supercharge combat cadence.', 'dh_havoc_chaos', { cd: 0.05, dmg: 0.05 }),
      n1R('dh_havoc_leech', 'Soul Rending', 'heart', 'Shattered souls mend flesh mid-flight.', 'dh_havoc_fel', { leech: 0.014, spd: 0.04 }),
      cap('dh_havoc_meta', 'Metamorphosis', 'crown', 'Unleash your inner demon for devastating speed and power.', ['dh_havoc_momentum', 'dh_havoc_leech'], { dmg: 0.16, cd: 0.08, leech: 0.018 }),
    ]),
    makeSpec('vengeance', 'Vengeance', '#4ade80', 'Soul Fragments & Sigils', [
      n0L('dh_veng_sigil', 'Focused Sigils', 'sparkles', 'Fel runes scorch a much wider perimeter.', { area: 0.08 }),
      n0R('dh_veng_spikes', 'Demon Spikes', 'shield', 'Hardened fel hide turns aside heavy hits.', { armor: 3, hp: 16 }),
      n1L('dh_veng_fallout', 'Fallout', 'flame', 'Immolated foes burst into wider explosions.', 'dh_veng_sigil', { dmg: 0.06, area: 0.06 }),
      n1R('dh_veng_charred', 'Charred Flesh', 'heart', 'Harvested fragments knit wounds reliably.', 'dh_veng_spikes', { regen: 0.5, leech: 0.01 }),
      cap('dh_veng_devastation', 'Fel Devastation', 'crown', 'Expel roaring fel flames that heal as they consume.', ['dh_veng_fallout', 'dh_veng_charred'], { hp: 36, armor: 5, area: 0.12 }),
    ]),
  ],

  rogue: [
    makeSpec('assassination', 'Assassination', '#a3e635', 'Poisons & Bleeds', [
      n0L('rog_ass_venom', 'Deadly Brew', 'skull', 'Layered toxins deal relentless lethal damage.', { dmg: 0.07 }),
      n0R('rog_ass_leech', 'Leeching Poison', 'heart', 'Coated daggers siphon vitality back to you.', { leech: 0.012 }),
      n1L('rog_ass_alacrity', 'Alacrity', 'zap', 'Practiced strikes speed every follow-up.', 'rog_ass_venom', { cd: 0.05, spd: 0.03 }),
      n1R('rog_ass_crimson', 'Crimson Tempest', 'flame', 'Spinning blades spread poison over larger areas.', 'rog_ass_leech', { area: 0.08, dmg: 0.04 }),
      cap('rog_ass_kingsbane', 'Kingsbane', 'crown', 'An envenomed strike that leaves foes doomed.', ['rog_ass_alacrity', 'rog_ass_crimson'], { dmg: 0.17, cd: 0.06 }),
    ]),
    makeSpec('outlaw', 'Outlaw', '#fbbf24', 'Flurry & Fortune', [
      n0L('rog_out_flurry', 'Blade Flurry', 'swords', 'Twin blades carve wider arcs through mobs.', { area: 0.08 }),
      n0R('rog_out_fleet', 'Fleet Footed', 'wind', 'Nimble footwork keeps you ahead of danger.', { spd: 0.07 }),
      n1L('rog_out_adrenaline', 'Adrenaline Rush', 'zap', 'High tempo shreds cooldown recovery times.', 'rog_out_flurry', { cd: 0.06, dmg: 0.03 }),
      n1R('rog_out_iron', 'Iron Stomach', 'heart', 'Grit and luck sustain you through brawls.', 'rog_out_fleet', { hp: 18, regen: 0.4 }),
      cap('rog_out_roll', 'Roll the Bones', 'crown', 'Fortune favors the bold with ruthless tempo.', ['rog_out_adrenaline', 'rog_out_iron'], { dmg: 0.12, cd: 0.08, spd: 0.08 }),
    ]),
    makeSpec('subtlety', 'Subtlety', '#a78bfa', 'Shadow Dance', [
      n0L('rog_sub_find', 'Find Weakness', 'eye', 'Pinpoint precision exposes every vulnerability.', { dmg: 0.08 }),
      n0R('rog_sub_soothing', 'Soothing Darkness', 'heart', 'Shrouded steps quietly mend battle scars.', { regen: 0.45 }),
      n1L('rog_sub_shadow', 'Shadow Focus', 'zap', 'Effortless strikes fire far more often.', 'rog_sub_find', { cd: 0.05, spd: 0.04 }),
      n1R('rog_sub_shuriken', 'Shuriken Storm', 'sparkles', 'Throwing stars fan across broader crowds.', 'rog_sub_soothing', { area: 0.08, dmg: 0.04 }),
      cap('rog_sub_dance', 'Shadow Dance', 'crown', 'Strike from the veil with devastating speed.', ['rog_sub_shadow', 'rog_sub_shuriken'], { dmg: 0.15, cd: 0.08, area: 0.08 }),
    ]),
  ],

  monk: [
    makeSpec('brewmaster', 'Brewmaster', '#fbbf24', 'Stagger & Fortitude', [
      n0L('mnk_bm_stagger', 'High Tolerance', 'shield', 'Fluid stance cushions heavy impacts.', { armor: 3, hp: 16 }),
      n0R('mnk_bm_keg', 'Keg Smash', 'flame', 'Splashing brews coat wider clusters of foes.', { area: 0.08 }),
      n1L('mnk_bm_celestial', 'Celestial Brew', 'heart', 'Herbal draughts steadily restore vitality.', 'mnk_bm_stagger', { regen: 0.5, hp: 14 }),
      n1R('mnk_bm_breath', 'Charred Passions', 'sparkles', 'Ignited vapors amplify your AoE fury.', 'mnk_bm_keg', { dmg: 0.07, area: 0.05 }),
      cap('mnk_bm_niuzao', 'Invoke Niuzao', 'crown', 'Channel the Black Ox to stand unbowed.', ['mnk_bm_celestial', 'mnk_bm_breath'], { hp: 42, armor: 5, dmg: 0.09 }),
    ]),
    makeSpec('mistweaver', 'Mistweaver', '#34d399', 'Jade Mists & Renewal', [
      n0L('mnk_mw_renewing', 'Renewing Mist', 'heart', 'Soothing chi weaves constant regeneration.', { regen: 0.55 }),
      n0R('mnk_mw_chi', 'Chi Burst', 'wind', 'Graceful surges propel you swiftly onward.', { spd: 0.06 }),
      n1L('mnk_mw_teachings', 'Ancient Teachings', 'sparkles', 'Martial harmony converts strikes into healing.', 'mnk_mw_renewing', { leech: 0.014, cd: 0.03 }),
      n1R('mnk_mw_uplift', 'Uplifting Trance', 'zap', 'Focused breathing accelerates every cycle.', 'mnk_mw_chi', { cd: 0.05, area: 0.05 }),
      cap('mnk_mw_yulon', "Invoke Yu'lon", 'crown', 'Call the Jade Serpent for boundless harmony.', ['mnk_mw_teachings', 'mnk_mw_uplift'], { regen: 0.9, leech: 0.018, cd: 0.06 }),
    ]),
    makeSpec('windwalker', 'Windwalker', '#2dd4bf', 'Tempest Strikes', [
      n0L('mnk_ww_combo', 'Combo Strikes', 'swords', 'Chained techniques amplify every hit.', { dmg: 0.07 }),
      n0R('mnk_ww_celerity', 'Celerity', 'wind', 'Light-footed momentum keeps you untouchable.', { spd: 0.07 }),
      n1L('mnk_ww_fists', 'Fists of Fury', 'zap', 'Blistering flurries lower all cooldowns.', 'mnk_ww_combo', { cd: 0.05, dmg: 0.04 }),
      n1R('mnk_ww_whirling', 'Whirling Dragon Punch', 'sparkles', 'Rising cyclones strike wider packs.', 'mnk_ww_celerity', { area: 0.08, spd: 0.03 }),
      cap('mnk_ww_xuen', 'Invoke Xuen', 'crown', 'Strike alongside the White Tiger with lightning fury.', ['mnk_ww_fists', 'mnk_ww_whirling'], { dmg: 0.16, cd: 0.07, spd: 0.06 }),
    ]),
  ],

  druid: [
    makeSpec('balance', 'Balance', '#a78bfa', 'Astral & Lunar Power', [
      n0L('dru_bal_eclipse', 'Eclipse', 'sun', 'Aligned heavens sharpen arcane and nature casts.', { dmg: 0.07 }),
      n0R('dru_bal_starfall', 'Starfall', 'sparkles', 'Falling stars blanket far wider zones.', { area: 0.08 }),
      n1L('dru_bal_solstice', 'Solstice', 'zap', 'Celestial surges trim spell cooldowns.', 'dru_bal_eclipse', { cd: 0.05, area: 0.04 }),
      n1R('dru_bal_astral', 'Astral Communion', 'moon', 'Tidal balance amplifies cosmic blasts.', 'dru_bal_starfall', { dmg: 0.06, cd: 0.03 }),
      cap('dru_bal_incarn', 'Incarnation: Chosen of Elune', 'crown', 'Bathe the battlefield in relentless starfire.', ['dru_bal_solstice', 'dru_bal_astral'], { dmg: 0.16, area: 0.14 }),
    ]),
    makeSpec('feral', 'Feral', '#fb923c', 'Tooth & Claw', [
      n0L('dru_fer_rake', 'Bloodtalons', 'swords', 'Rend claws tear fiercely into every foe.', { dmg: 0.07 }),
      n0R('dru_fer_dash', 'Feline Swiftness', 'wind', 'Predatory stride increases movement speed.', { spd: 0.07 }),
      n1L('dru_fer_saber', 'Sabertooth', 'flame', 'Deep bleeds accelerate ferocious finishers.', 'dru_fer_rake', { cd: 0.05, dmg: 0.04 }),
      n1R('dru_fer_pred', 'Predatory Swiftness', 'heart', 'Fluid strikes siphon vital warmth.', 'dru_fer_dash', { leech: 0.013, spd: 0.04 }),
      cap('dru_fer_berserk', 'Berserk', 'crown', 'Unleash feral bloodlust in a tearing frenzy.', ['dru_fer_saber', 'dru_fer_pred'], { dmg: 0.14, cd: 0.08, leech: 0.015 }),
    ]),
    makeSpec('guardian', 'Guardian', '#f59e0b', 'Ursoc Ironfur', [
      n0L('dru_grd_thick', 'Thick Hide', 'shield', 'Layered fur and bone deflect brutal hits.', { armor: 3, hp: 16 }),
      n0R('dru_grd_thrash', 'Earthwarden', 'flame', 'Crushing thrash slams shake wider earth.', { area: 0.08 }),
      n1L('dru_grd_regen', 'Frenzied Regeneration', 'heart', 'Primal tenacity rapidly mends wounds.', 'dru_grd_thick', { regen: 0.5, hp: 16 }),
      n1R('dru_grd_galactic', 'Galactic Guardian', 'sparkles', 'Moonlit pulses empower sweeping claws.', 'dru_grd_thrash', { dmg: 0.06, armor: 2 }),
      cap('dru_grd_ursoc', 'Incarnation: Guardian of Ursoc', 'crown', 'Towering ursine strength overwhelms all threats.', ['dru_grd_regen', 'dru_grd_galactic'], { hp: 42, armor: 6, area: 0.1 }),
    ]),
    makeSpec('restoration', 'Restoration', '#4ade80', 'Emerald Growth', [
      n0L('dru_rst_ysera', "Ysera's Gift", 'heart', 'Nature gently knits your wounds over time.', { regen: 0.55 }),
      n0R('dru_rst_abun', 'Abundance', 'sparkles', 'Lush blooms spread vitality and speed.', { area: 0.07, spd: 0.03 }),
      n1L('dru_rst_cult', 'Cultivation', 'zap', 'Thriving roots quicken every spell cycle.', 'dru_rst_ysera', { cd: 0.05, regen: 0.35 }),
      n1R('dru_rst_verdant', 'Verdant Infusion', 'shield', 'Barkskin wards keep you safely rooted.', 'dru_rst_abun', { hp: 20, leech: 0.01 }),
      cap('dru_rst_tranq', 'Tranquility', 'crown', 'A serene emerald aura restores health and grace.', ['dru_rst_cult', 'dru_rst_verdant'], { regen: 1.0, hp: 28, cd: 0.06 }),
    ]),
  ],

  hunter: [
    makeSpec('beastmastery', 'Beast Mastery', '#a3e635', 'Wild Companion Fury', [
      n0L('hun_bm_frenzy', 'Frenzy', 'zap', 'Packed ferocity accelerates every command.', { cd: 0.05 }),
      n0R('hun_bm_aspect', 'Aspect of the Beast', 'swords', 'Primal instincts heighten every strike.', { dmg: 0.06 }),
      n1L('hun_bm_trail', 'Trailblazer', 'wind', 'Swift wilderness strides outrun the horde.', 'hun_bm_frenzy', { spd: 0.07, cd: 0.03 }),
      n1R('hun_bm_stomp', 'Stomp', 'sparkles', 'Thundering impacts widen AoE shockwaves.', 'hun_bm_aspect', { area: 0.08, dmg: 0.04 }),
      cap('hun_bm_wrath', 'Bestial Wrath', 'crown', 'Unleash savage harmony for nonstop barrage.', ['hun_bm_trail', 'hun_bm_stomp'], { dmg: 0.14, cd: 0.08, spd: 0.05 }),
    ]),
    makeSpec('marksmanship', 'Marksmanship', '#38bdf8', 'Lethal Precision', [
      n0L('hun_mm_careful', 'Careful Aim', 'eye', 'Steady sights pierce armored targets.', { dmg: 0.08 }),
      n0R('hun_mm_trick', 'Trick Shots', 'sparkles', 'Ricocheting arrows fan wider through crowds.', { area: 0.08 }),
      n1L('hun_mm_lethal', 'Streamline', 'zap', 'Honed draw speed trims spell cooldowns.', 'hun_mm_careful', { cd: 0.05, dmg: 0.04 }),
      n1R('hun_mm_volley', 'Salvo', 'flame', 'Explosive volleys carpet wider corridors.', 'hun_mm_trick', { area: 0.06, dmg: 0.05 }),
      cap('hun_mm_trueshot', 'Trueshot', 'crown', 'Every shot lands dead-center with blinding speed.', ['hun_mm_lethal', 'hun_mm_volley'], { dmg: 0.18, cd: 0.07 }),
    ]),
    makeSpec('survival', 'Survival', '#fb923c', 'Wildfire & Grit', [
      n0L('hun_sv_bomb', 'Wildfire Infusion', 'flame', 'Volatile flasks burn broader zones.', { area: 0.08 }),
      n0R('hun_sv_vigor', 'Nature’s Mending', 'heart', 'Field craft toughens hide and recovery.', { hp: 18, regen: 0.3 }),
      n1L('hun_sv_alpha', 'Alpha Predator', 'swords', 'Relentless hunts strike deeper and harder.', 'hun_sv_bomb', { dmg: 0.07, cd: 0.03 }),
      n1R('hun_sv_born', 'Born to Be Wild', 'wind', 'Nimble traps and leaps keep you agile.', 'hun_sv_vigor', { spd: 0.06, armor: 2 }),
      cap('hun_sv_coord', 'Coordinated Assault', 'crown', 'Harass and obliterate foes in relentless rhythm.', ['hun_sv_alpha', 'hun_sv_born'], { dmg: 0.14, area: 0.1, hp: 26 }),
    ]),
  ],

  mage: [
    makeSpec('arcane', 'Arcane', '#c084fc', 'Raw Mana Mastery', [
      n0L('mag_arc_clear', 'Clearcasting', 'zap', 'Pure mana flows shorten every cooldown.', { cd: 0.05 }),
      n0R('mag_arc_echo', 'Arcane Echo', 'sparkles', 'Resonating bursts ripple across wider space.', { area: 0.08 }),
      n1L('mag_arc_ampl', 'Amplification', 'eye', 'Focused glyphs surge spell damage skyward.', 'mag_arc_clear', { dmg: 0.08, cd: 0.03 }),
      n1R('mag_arc_chron', 'Chrono Shift', 'wind', 'Warped time hastens every step you take.', 'mag_arc_echo', { spd: 0.07, area: 0.04 }),
      cap('mag_arc_power', 'Arcane Surge', 'crown', 'Detonate overflowing mana for overwhelming power.', ['mag_arc_ampl', 'mag_arc_chron'], { dmg: 0.16, cd: 0.08, area: 0.08 }),
    ]),
    makeSpec('fire', 'Fire', '#fb923c', 'Pyromaniac Ignition', [
      n0L('mag_fir_ignite', 'Ignite', 'flame', 'Roaring embers scorch enemies continuously.', { dmg: 0.08 }),
      n0R('mag_fir_flame', 'Flame Patch', 'sun', 'Blazing ground engulfs wider packs.', { area: 0.08 }),
      n1L('mag_fir_pyro', 'Pyromaniac', 'zap', 'Hot streaks chain spells with furious tempo.', 'mag_fir_ignite', { cd: 0.05, dmg: 0.04 }),
      n1R('mag_fir_cauterize', 'Cauterize', 'heart', 'Seared wounds stabilize amidst infernos.', 'mag_fir_flame', { regen: 0.4, hp: 14 }),
      cap('mag_fir_combust', 'Combustion', 'crown', 'Erupt in living flame and melt every wave.', ['mag_fir_pyro', 'mag_fir_cauterize'], { dmg: 0.18, area: 0.12 }),
    ]),
    makeSpec('frost', 'Frost', '#38bdf8', 'Shattering Winter', [
      n0L('mag_fr_shatter', 'Shatter', 'snowflake', 'Frozen targets crack under lethal bursts.', { dmg: 0.07 }),
      n0R('mag_fr_blizz', 'Freezing Rain', 'sparkles', 'Glacial storms blanket wider ground.', { area: 0.08 }),
      n1L('mag_fr_icy', 'Thermal Void', 'zap', 'Crisp winter clarity reduces cooldowns.', 'mag_fr_shatter', { cd: 0.06, spd: 0.02 }),
      n1R('mag_fr_barrier', 'Ice Barrier', 'shield', 'Crystalline shields absorb stray hits.', 'mag_fr_blizz', { armor: 3, hp: 18 }),
      cap('mag_fr_veins', 'Icy Veins', 'crown', 'Channel absolute zero at blistering speed.', ['mag_fr_icy', 'mag_fr_barrier'], { cd: 0.09, dmg: 0.12, area: 0.1 }),
    ]),
  ],

  warlock: [
    makeSpec('affliction', 'Affliction', '#a855f7', 'Curses & Soul Siphon', [
      n0L('wlk_aff_agony', 'Writhing in Agony', 'skull', 'Creeping curses steadily escalate damage.', { dmg: 0.07 }),
      n0R('wlk_aff_siphon', 'Siphon Life', 'heart', 'Wilting souls feed vitality straight to you.', { leech: 0.015 }),
      n1L('wlk_aff_seed', 'Sow the Seeds', 'sparkles', 'Corrupting seeds burst across larger areas.', 'wlk_aff_agony', { area: 0.09, dmg: 0.04 }),
      n1R('wlk_aff_drain', 'Inevitable Demise', 'zap', 'Drained essence speeds your next hex.', 'wlk_aff_siphon', { cd: 0.05, leech: 0.008 }),
      cap('wlk_aff_darkglare', 'Darkglare', 'crown', 'Extend and amplify every agonizing curse.', ['wlk_aff_seed', 'wlk_aff_drain'], { dmg: 0.15, leech: 0.02, area: 0.1 }),
    ]),
    makeSpec('demonology', 'Demonology', '#818cf8', 'Demonic Pact & Horde', [
      n0L('wlk_dem_link', 'Soul Link', 'shield', 'Bound fiends share burdens and bolster health.', { hp: 20, armor: 2 }),
      n0R('wlk_dem_core', 'Demonic Core', 'zap', 'Empowered imps accelerate casting rhythm.', { cd: 0.05 }),
      n1L('wlk_dem_implo', 'Implosion', 'flame', 'Detonating swarms blast wider crowds.', 'wlk_dem_link', { area: 0.08, dmg: 0.04 }),
      n1R('wlk_dem_tyrant', 'Demonic Calling', 'swords', 'Legions strike with heightened brutality.', 'wlk_dem_core', { dmg: 0.07, cd: 0.03 }),
      cap('wlk_dem_nether', 'Nether Portal', 'crown', 'Tear open a rift to overwhelm the zone.', ['wlk_dem_implo', 'wlk_dem_tyrant'], { dmg: 0.15, hp: 28, area: 0.1 }),
    ]),
    makeSpec('destruction', 'Destruction', '#f97316', 'Chaos & Brimstone', [
      n0L('wlk_des_flash', 'Flashpoint', 'flame', 'Seared targets ignite explosive chaos.', { dmg: 0.08 }),
      n0R('wlk_des_fire', 'Fire and Brimstone', 'sun', 'Rain of fire engulfs much broader zones.', { area: 0.08 }),
      n1L('wlk_des_backdraft', 'Backdraft', 'zap', 'Conflagrations drastically shorten casts.', 'wlk_des_flash', { cd: 0.05, dmg: 0.04 }),
      n1R('wlk_des_leech', 'Soul Leech', 'heart', 'Chaos scorches fuel dark regeneration.', 'wlk_des_fire', { leech: 0.011, regen: 0.3 }),
      cap('wlk_des_infernal', 'Summon Infernal', 'crown', 'Call down a meteor of unstoppable fel fire.', ['wlk_des_backdraft', 'wlk_des_leech'], { dmg: 0.18, area: 0.12 }),
    ]),
  ],

  priest: [
    makeSpec('discipline', 'Discipline', '#fde68a', 'Atonement & Wards', [
      n0L('pri_dis_atone', 'Atonement', 'heart', 'Radiant penance turns damage into healing.', { leech: 0.013 }),
      n0R('pri_dis_ward', 'Power Word: Shield', 'shield', 'Golden barriers fortify resilience.', { armor: 3, hp: 16 }),
      n1L('pri_dis_schism', 'Schism', 'sun', 'Focused judgment weakens enemy resolve.', 'pri_dis_atone', { dmg: 0.07, cd: 0.03 }),
      n1R('pri_dis_twist', 'Twist of Fate', 'zap', 'Tipped scales quicken every miracle.', 'pri_dis_ward', { cd: 0.05, regen: 0.3 }),
      cap('pri_dis_rapture', 'Rapture', 'crown', 'Command radiant shields while punishing evil.', ['pri_dis_schism', 'pri_dis_twist'], { hp: 30, armor: 4, dmg: 0.12, leech: 0.012 }),
    ]),
    makeSpec('holy', 'Holy', '#f8fafc', 'Beacon of Purity', [
      n0L('pri_hol_renew', 'Trail of Light', 'heart', 'Lingering hymns mend wounds continuously.', { regen: 0.55 }),
      n0R('pri_hol_nova', 'Holy Nova', 'sparkles', 'Bursts of pure light sweep wider ground.', { area: 0.08 }),
      n1L('pri_hol_feather', 'Angelic Feather', 'wind', 'Swift grace lifts every footstep.', 'pri_hol_renew', { spd: 0.06, regen: 0.3 }),
      n1R('pri_hol_smite', 'Divine Star', 'sun', 'Piercing radiance burns foes on both passes.', 'pri_hol_nova', { dmg: 0.07, area: 0.05 }),
      cap('pri_hol_apoth', 'Apotheosis', 'crown', 'Ascend in blinding light and serene power.', ['pri_hol_feather', 'pri_hol_smite'], { regen: 0.9, area: 0.12, cd: 0.07 }),
    ]),
    makeSpec('shadow', 'Shadow', '#c084fc', 'Voidform & Madness', [
      n0L('pri_shd_dark', 'Dark Thoughts', 'eye', 'Whispers sharpen every psychic blast.', { dmg: 0.08 }),
      n0R('pri_shd_misery', 'Misery', 'skull', 'Seeping shadows envelop wider clusters.', { area: 0.08 }),
      n1L('pri_shd_surge', 'Void Eruption', 'zap', 'Crashing madness hastens spell flow.', 'pri_shd_dark', { cd: 0.06, dmg: 0.04 }),
      n1R('pri_shd_vamp', 'Vampiric Embrace', 'heart', 'Shadow tendrils siphon life relentlessly.', 'pri_shd_misery', { leech: 0.014, dmg: 0.03 }),
      cap('pri_shd_voidform', 'Voidform', 'crown', 'Surrender to the Void for surging power.', ['pri_shd_surge', 'pri_shd_vamp'], { dmg: 0.17, cd: 0.08, leech: 0.012 }),
    ]),
  ],

  shaman: [
    makeSpec('elemental', 'Elemental', '#38bdf8', 'Storm & Lava Surge', [
      n0L('shm_ele_overload', 'Elemental Overload', 'zap', 'Echoing bolts strike with extra potency.', { dmg: 0.07 }),
      n0R('shm_ele_after', 'Aftershock', 'flame', 'Seismic quakes expand across wider earth.', { area: 0.08 }),
      n1L('shm_ele_surge', 'Lava Surge', 'sun', 'Molten procs drastically lower cooldowns.', 'shm_ele_overload', { cd: 0.05, dmg: 0.04 }),
      n1R('shm_ele_fury', 'Stormkeeper', 'sparkles', 'Charged skies widen lightning arcs.', 'shm_ele_after', { area: 0.06, cd: 0.03 }),
      cap('shm_ele_ascend', 'Ascendance', 'crown', 'Channel the elements as living lava and storm.', ['shm_ele_surge', 'shm_ele_fury'], { dmg: 0.17, area: 0.12 }),
    ]),
    makeSpec('enhancement', 'Enhancement', '#60a5fa', 'Maelstrom Fury', [
      n0L('shm_enh_windfury', 'Windfury', 'wind', 'Gale-charged strikes speed movement and swing.', { spd: 0.06, cd: 0.03 }),
      n0R('shm_enh_mael', 'Maelstrom Weapon', 'swords', 'Storm-forged arms hit with surging force.', { dmg: 0.07 }),
      n1L('shm_enh_crash', 'Crash Lightning', 'zap', 'Arcing blows bathe wider ranks in static.', 'shm_enh_windfury', { area: 0.08, cd: 0.03 }),
      n1R('shm_enh_wolf', 'Feral Lunge', 'heart', 'Spirits sustain health during wild brawls.', 'shm_enh_mael', { leech: 0.013, hp: 14 }),
      cap('shm_enh_doom', 'Doom Winds', 'crown', 'Unleash relentless hurricane strikes on every side.', ['shm_enh_crash', 'shm_enh_wolf'], { dmg: 0.14, cd: 0.08, spd: 0.06 }),
    ]),
    makeSpec('restoration', 'Restoration', '#2dd4bf', 'Tidal Healing', [
      n0L('shm_rst_tide', 'Healing Stream', 'heart', 'Refreshing totems mend wounds continuously.', { regen: 0.5 }),
      n0R('shm_rst_spirit', 'Spirit Link', 'shield', 'Ancestral grace bolsters vitality and armor.', { hp: 18, armor: 2 }),
      n1L('shm_rst_waves', 'Tidal Waves', 'zap', 'Rolling currents smooth spell recovery.', 'shm_rst_tide', { cd: 0.05, regen: 0.3 }),
      n1R('shm_rst_rain', 'Healing Rain', 'sparkles', 'Downpours bless wide swaths of terrain.', 'shm_rst_spirit', { area: 0.08, hp: 14 }),
      cap('shm_rst_ancestral', 'Ancestral Guidance', 'crown', 'Let rushing waters restore and empower you.', ['shm_rst_waves', 'shm_rst_rain'], { regen: 0.9, hp: 30, cd: 0.06 }),
    ]),
  ],

  evoker: [
    makeSpec('devastation', 'Devastation', '#fb923c', 'Red & Blue Flights', [
      n0L('evk_dev_mastery', 'Giantkiller', 'flame', 'Dragonfire sears through towering foes.', { dmg: 0.08 }),
      n0R('evk_dev_shatter', 'Shattering Star', 'sparkles', 'Arcane breaths span a wider cone.', { area: 0.08 }),
      n1L('evk_dev_burnout', 'Burnout', 'zap', 'Blazing momentum speeds every breath.', 'evk_dev_mastery', { cd: 0.05, spd: 0.03 }),
      n1R('evk_dev_scint', 'Scintillation', 'eye', 'Eternity surges amplify arcane blasts.', 'evk_dev_shatter', { dmg: 0.06, area: 0.05 }),
      cap('evk_dev_rage', 'Dragonrage', 'crown', 'Unleash unchecked fury of the Red and Blue flights.', ['evk_dev_burnout', 'evk_dev_scint'], { dmg: 0.18, area: 0.12 }),
    ]),
    makeSpec('preservation', 'Preservation', '#34d399', 'Green & Bronze Flights', [
      n0L('evk_prs_emerald', 'Emerald Blossom', 'heart', 'Dreaming blooms radiate constant renewal.', { regen: 0.55 }),
      n0R('evk_prs_time', 'Temporal Anomaly', 'wind', 'Shifted timelines hasten your stride.', { spd: 0.06, cd: 0.02 }),
      n1L('evk_prs_life', 'Lifebind', 'shield', 'Bound essence softens incoming strikes.', 'evk_prs_emerald', { hp: 20, armor: 2 }),
      n1R('evk_prs_echo', 'Reversion', 'zap', 'Rewound moments accelerate recovery.', 'evk_prs_time', { cd: 0.05, regen: 0.3 }),
      cap('evk_prs_dream', 'Dream Flight', 'crown', 'Soar above the fray, leaving healing mist behind.', ['evk_prs_life', 'evk_prs_echo'], { regen: 0.9, hp: 32, spd: 0.06 }),
    ]),
    makeSpec('augmentation', 'Augmentation', '#fbbf24', 'Black & Bronze Might', [
      n0L('evk_aug_ebon', 'Ebon Might', 'shield', 'Earthen scales harden health and defense.', { armor: 3, dmg: 0.04 }),
      n0R('evk_aug_seismic', 'Seismic Slam', 'sparkles', 'Black flight tremors widen every blast.', { area: 0.08 }),
      n1L('evk_aug_mot', 'Moment of Symmetry', 'zap', 'Balanced sands shorten every cooldown.', 'evk_aug_ebon', { cd: 0.05, hp: 14 }),
      n1R('evk_aug_breath', 'Overlord', 'flame', 'Empowering tremors hit far harder.', 'evk_aug_seismic', { dmg: 0.07, area: 0.04 }),
      cap('evk_aug_aeons', 'Breath of Eons', 'crown', 'Command time and stone in one shattering swoop.', ['evk_aug_mot', 'evk_aug_breath'], { dmg: 0.14, armor: 4, area: 0.1, cd: 0.05 }),
    ]),
  ],
};

export function formatTalentEffects(effects: Partial<MetaBonuses>, rankMultiplier = 1): string {
  const parts: string[] = [];
  if (effects.dmg) parts.push(`+${Math.round(effects.dmg * 100 * rankMultiplier)}% Damage`);
  if (effects.cd) parts.push(`-${Math.round(effects.cd * 100 * rankMultiplier)}% Cooldowns`);
  if (effects.area) parts.push(`+${Math.round(effects.area * 100 * rankMultiplier)}% Area`);
  if (effects.spd) parts.push(`+${Math.round(effects.spd * 100 * rankMultiplier)}% Move Speed`);
  if (effects.hp) parts.push(`+${Math.round(effects.hp * rankMultiplier)} Max HP`);
  if (effects.armor) parts.push(`+${Math.round(effects.armor * rankMultiplier)} Armor`);
  if (effects.regen) parts.push(`+${Number((effects.regen * rankMultiplier).toFixed(2))} Regen/s`);
  if (effects.leech) parts.push(`+${(effects.leech * 100 * rankMultiplier).toFixed(1)}% Leech`);
  return parts.join(' · ');
}

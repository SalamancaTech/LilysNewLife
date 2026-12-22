# **LILY'S LIFE: V7 WARDROBE \- FOOTWEAR**

**Version:** 7.0 (The Platform Update) **Slot:** `[FEET]`

## **SYSTEM LEGEND**

* **Mobility:** (0-10) Movement efficiency. **Low Mobility** increases **Vitality Drain** per mile.  
* **Grace Req:** (0-10) The skill floor needed to walk without stumbling.  
* **Noise:** (0-10) Auditory Visibility. High Noise attracts attention.  
* **Insulation:** (0-100) Resistance to **Cold/Wet** floors.

## **I. THE NATURAL TIER (Exposure)**

### **ITEM 01: THE RAW (Bare Feet)**

**ID:** `item_shoes_none` **Tags:** `[VULNERABLE]`, `[DIRTY_RISK]`, `[SILENT]`.

* **V7 Environmental Data:**  
  * **Mobility:** 5 (Slowed by rough terrain).  
  * **Insulation:** 0\. **CRITICAL FREEZE RISK**.  
  * **Noise:** 0 (Ghost).  
* **V7 State Mechanics:**  
  * **Injury Risk:** 10% chance per turn of **\[CUT\]** on city streets.  
  * **Social:** **\[FAUX\_PAS\]** everywhere except Home/Beach/Pool.  
* **Narrative Hook:** "Pale skin against asphalt. You feel connected to the ground, but dangerously exposed."  
* **Ashley's Critique:** "You look like you just escaped a cult. Put something on your feet."

### **ITEM 02: THE PLUSH (Bunny Slippers)**

**ID:** `item_shoes_slippers` **Tags:** `[COMFORT]`, `[HOME]`, `[SOFT]`.

* **V7 Environmental Data:**  
  * **Mobility:** 4 (Shuffle speed).  
  * **Insulation:** 40 (Warm).  
  * **Noise:** 1 (Shuffle).  
* **V7 State Mechanics:**  
  * **Soggy:** Ruined instantly by **\[WET\]** or **\[DIRTY\]** environments.  
  * **Sanctuary:** Grants \+1 **Composure** regen while in `[HOME]` zones.  
* **Narrative Hook:** "Synthetic fur and foam. It’s hard to take yourself seriously, which is the point."

## **II. THE UTILITY TIER (Function)**

### **ITEM 03: THE RELICS (Worn Sneakers)**

**ID:** `item_shoes_sneakers` **Tags:** `[MASCULINE]`, `[SPEED]`, `[STEALTH]`.

* **V7 Environmental Data:**  
  * **Mobility:** **10 (Parkour Ready)**.  
  * **Grace Req:** 0\.  
  * **Noise:** 1 (Rubber soles).  
* **V7 State Mechanics:**  
  * **Echo Synergy:** Buffs **\[ATHLETE\]** and **\[ESCAPE\]** actions.  
  * **Social:** **\[CONTEXT\_CLASH\]** in Clubs/Boutiques.  
* **Narrative Hook:** "Faded canvas. They mold to your feet perfectly. You move like a ghost."

### **ITEM 04: THE COMMUTE (Ballet Flats)**

**ID:** `item_shoes_flats` **Tags:** `[BASIC]`, `[SAFE]`, `[NO_SUPPORT]`.

* **V7 Environmental Data:**  
  * **Mobility:** 6\.  
  * **Grace Req:** 2\.  
  * **Insulation:** 5 (Thin sole).  
* **V7 State Mechanics:**  
  * **Pain:** Zero arch support drains \-2 **Vitality** per hour of standing.  
  * **Puddle Risk:** Any water depth \> 0.5 inch soaks the foot instantly.  
* **Narrative Hook:** "You feel grounded, but small. The 'I gave up' shoe."  
* **Ashley's Critique:** "The Mullet of footwear. Business in the front, giving up in the back."

### **ITEM 05: THE STOMPERS (Combat Boots)**

**ID:** `item_shoes_boots` **Tags:** `[TOUGH]`, `[HEAVY]`, `[INTIMIDATION]`.

* **V7 Environmental Data:**  
  * **Mobility:** 7 (Heavy but durable).  
  * **Grace Req:** 3 (Must lift feet).  
  * **Insulation:** 60 (Waterproof).  
* **V7 State Mechanics:**  
  * **Noise:** **8 (Heavy Thud)**. People hear you coming.  
  * **Weapon:** Adds \+5 Damage to **\[KICK\]** actions.  
* **Narrative Hook:** "Laced tight. You feel anchored. Let them look; you can kick back."

## **III. THE SOCIAL TIER (Style)**

### **ITEM 06: THE SWEETHEART (Cork Wedges)**

**ID:** `item_shoes_wedges` **Tags:** `[CUTE]`, `[STABLE]`, `[SUMMER]`.

* **V7 Environmental Data:**  
  * **Mobility:** 6\.  
  * **Grace Req:** 3 (Wide base).  
  * **Height:** \+3 Inches.  
* **V7 State Mechanics:**  
  * **Terrain Master:** Immune to **Cobblestone** penalties (unlike stilettos).  
  * **Clomp:** High Noise factor on hard floors.  
* **Narrative Hook:** "Height without the wobble. It says 'I want to be tall, but I also want to carry a tray of drinks.'"

### **ITEM 07: THE HUSK (Faux-Fur Winter Boots)**

**ID:** `item_shoes_winter` **Tags:** `[WARM]`, `[BULKY]`, `[CUTE]`.

* **V7 Environmental Data:**  
  * **Mobility:** 5\.  
  * **Insulation:** **90 (MAX)**.  
  * **Heat Stress:** **80**. Do not wear indoors for long.  
* **V7 State Mechanics:**  
  * **Sweat Trap:** Causes **\[SWEATING\]** tag if worn in `[TEMP > 65°F]`.  
  * **Social:** Standard uniform for the "Basic Girl" archetype.  
* **Narrative Hook:** "Like walking on marshmallows. Your feet are the only warm part of you."

## **IV. THE GLAMOUR TIER (Risk)**

### **ITEM 08: THE STANDARD (Red Pumps)**

**ID:** `item_shoes_pumps` **Tags:** `[SEXY]`, `[PAINFUL]`, `[PROFESSIONAL]`.

* **V7 Environmental Data:**  
  * **Mobility:** 3 (Cannot run).  
  * **Grace Req:** 7\.  
  * **Height:** \+4 Inches.  
* **V7 State Mechanics:**  
  * **The Click:** **Noise 9**. Sharp, authoritative sound. Buffs **\[COMMANDING\]**.  
  * **Soft Ground:** Sinks into grass/mud (Mobility 0).  
* **Narrative Hook:** "Your center of gravity shifts. You are suddenly fragile and dangerous at the same time."

### **ITEM 09: THE CAGE (Gladiator Sandals)**

**ID:** `item_shoes_gladiator` **Tags:** `[COMPLEX]`, `[EXPOSED]`, `[SUMMER]`.

* **V7 Environmental Data:**  
  * **Mobility:** 5\.  
  * **Insulation:** 0\.  
  * **Exposure:** \+10% (Legs).  
* **V7 State Mechanics:**  
  * **Tan Lines:** Creates a complex geometric sunburn pattern.  
  * **Equip Time:** Takes 2 full turns to put on/take off.  
* **Narrative Hook:** "Straps all the way to the knee. You look like a warrior princess, or a very confused tourist."

### **ITEM 10: THE DOMME (Thigh-High Leather Boots)**

**ID:** `item_shoes_thighhigh` **Tags:** `[FETISH]`, `[POWER]`, `[WARM]`.

* **V7 Environmental Data:**  
  * **Mobility:** 4 (Stiff knees).  
  * **Grace Req:** 6\.  
  * **Insulation:** 70 (Leg coverage).  
* **V7 State Mechanics:**  
  * **Squeak:** High Noise.  
  * **Shadow Trait:** Highly attractive to **Submissive** NPCs.  
* **Narrative Hook:** "It erases the knee joint. You don't walk; you strut. A leather casing for the leg."

## **V. THE EXTREME TIER (Immobile)**

### **ITEM 11: THE MAN-EATERS (6-Inch Stilettos)**

**ID:** `item_shoes_stiletto` **Tags:** `[FETISH]`, `[IMMOBILE]`, `[MAX_VISIBILITY]`.

* **V7 Environmental Data:**  
  * **Mobility:** **1 (Hobbled)**. \-10 Vitality per mile.  
  * **Grace Req:** 10 (Perfection required).  
  * **Height:** \+6 Inches.  
* **V7 State Mechanics:**  
  * **Teeter:** Standing still requires micro-adjustments. High risk of `[TRIP]`.  
  * **The Arm:** Almost requires an escort (Mitch) to walk safely on uneven ground.  
* **Narrative Hook:** "Your feet are locked into an impossible angle. Every step is a calculated risk. You are a statue."  
* **Ashley's Critique:** "Cab to curb. Do not attempt stairs. Godspeed."

### **ITEM 12: THE POLE (Clear Platform Heels)**

**ID:** `item_shoes_stripper` **Tags:** `[TRASHY]`, `[PERFORMANCE]`, `[CLUB]`.

* **V7 Environmental Data:**  
  * **Mobility:** 2\.  
  * **Grace Req:** 8\.  
  * **Height:** \+7 Inches.  
* **V7 State Mechanics:**  
  * **Ankle Breaker:** Critical Failure on **\[GRACE\]** check results in **\[INJURY\]**.  
  * **Context:** **\[FAUX\_PAS\]** everywhere except the Club or Bedroom.  
* **Narrative Hook:** "Plastic towers. They elongate the leg to impossible proportions. You are 70% leg, 30% fear."


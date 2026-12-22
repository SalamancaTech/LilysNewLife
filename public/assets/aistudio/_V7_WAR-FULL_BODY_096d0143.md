# **LILY'S LIFE: V7 WARDROBE \- FULL BODY (LIFESTYLE)**

**Version:** 7.1 (The Lifestyle Update) **Slot:** `[OUTFIT_SET]` or `[OVERLAY]`

## **SYSTEM LEGEND**

* **Layering Logic:**  
  * **\[OVERLAY\]:** Worn *over* other clothes. Adds Insulation. Hides inner tags.  
  * **\[REPLACES\_TOP\]:** Occupies Top slot; Bottoms still required.  
  * **\[REPLACES\_SET\]:** A complete outfit. Hides Top & Bottom slots.  
* **Exposure:** (0-100%) Skin visibility.  
* **Insulation:** (0-100) Resistance to `[FREEZING]`.  
* **Heat Stress:** (0-100) Risk of `[OVERHEATING]`.

## **I. THE OUTER SHELL (Coats & Overlays)**

*Essential for Temperature Management. Hides your "True" outfit stats.*

### **ITEM 01: THE BUNKER (Eli's Oversized Hoodie)**

**ID:** `item_body_hoodie` **Tags:** `[MASCULINE]`, `[COMFORT]`, `[HIDDEN]`.

* **V7 Environmental Data:**  
  * **Layering:** `[OVERLAY]`.  
  * **Insulation:** 60 (Heavy Cotton).  
  * **Exposure:** 0%.  
  * **Heat Stress:** 40\.  
* **V7 State Mechanics:**  
  * **Invisibility:** Reduces **Visibility** by \-50%.  
  * **Security:** \+10 Sync when worn over `[REVEALING]` items (The "Safety Blanket").  
* **Narrative Hook:** "Faded grey cotton. Hood up creates a 'Don't Perceive Me' field."

### **ITEM 02: THE PUFF (Winter Parka)**

**ID:** `item_body_parka` **Tags:** `[SURVIVAL]`, `[BULKY]`, `[WARM]`.

* **V7 Environmental Data:**  
  * **Layering:** `[OVERLAY]`.  
  * **Insulation:** **100 (MAX)**. Immune to Cold.  
  * **Exposure:** 0%.  
  * **Heat Stress:** **90**. Lethal indoors.  
* **V7 State Mechanics:**  
  * **The Sauna:** Must be removed immediately inside or suffer \-10 Vitality/turn.  
  * **Silhouette:** Reduces **\[ALLURE\]** to 0\. You are a marshmallow.  
* **Narrative Hook:** "Down-filled armor. You are warm, but you have the turning radius of a bus."

### **ITEM 03: THE TRENCH (Beige Coat)**

**ID:** `item_body_trench` **Tags:** `[CLASSIC]`, `[MYSTERIOUS]`, `[WATERPROOF]`.

* **V7 Environmental Data:**  
  * **Layering:** `[OVERLAY]`.  
  * **Insulation:** 40 (Windbreak).  
  * **Exposure:** Variable.  
  * **Heat Stress:** 30\.  
* **V7 State Mechanics:**  
  * **The Reveal:** Grants **ACT \[Flash\]**. Opens coat to show outfit underneath.  
  * **Rain Guard:** Prevents `[WET]` status on inner clothes.  
* **Narrative Hook:** "Noir detective energy. Keeps the rain off the silk."

## **II. THE CASUAL SETS (Daywear)**

### **ITEM 04: THE ROOKIE (Floral Sundress)**

**ID:** `item_body_sundress` **Tags:** `[FEMININE]`, `[THIN]`, `[WIND_RISK]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_TOP]`.  
  * **Insulation:** 10\.  
  * **Exposure:** 60%.  
  * **Heat Stress:** 5\.  
* **V7 State Mechanics:**  
  * **Marilyn Moment:** `[WIND]` events cause **Critical Exposure** (100% Visibility).  
  * **Foundation Sync:** High. Requires cute underwear.  
* **Narrative Hook:** "Bright polyester optimism. A skirt that flares when you spin."

### **ITEM 05: THE CANVAS (Denim Overalls)**

**ID:** `item_body_overalls` **Tags:** `[CUTE]`, `[RUGGED]`, `[TOMBOY]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_TOP]`. (Requires Inner Top/Bra).  
  * **Insulation:** 40 (Denim).  
  * **Exposure:** 20%.  
  * **Heat Stress:** 40\.  
* **V7 State Mechanics:**  
  * **Utility:** \+2 Inventory Slots (Big Pockets).  
  * **Social:** **\[DIRTY\_OK\]**. Accepted in rougher zones without penalty.  
* **Narrative Hook:** "Utility chic. You look like you're ready to paint a nursery or fix a tractor."

### **ITEM 06: THE WEEKENDER (Jersey Romper)**

**ID:** `item_body_romper` **Tags:** `[COMFORT]`, `[CASUAL]`, `[EASY]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_SET]`.  
  * **Insulation:** 15\.  
  * **Exposure:** 50% (Legs/Arms).  
  * **Heat Stress:** 10\.  
* **V7 State Mechanics:**  
  * **The Bladder Trap:** Takes 2 full turns to remove for bathroom breaks. High Risk if `[DRUNK]`.  
  * **Mobility:** High. No skirt to worry about.  
* **Narrative Hook:** "It's basically a socially acceptable onesie. Maximum comfort, minimum bathroom efficiency."

## **III. THE SOCIAL SETS (Power & Grace)**

### **ITEM 07: THE EXECUTIVE (Blazer Dress)**

**ID:** `item_body_blazerdress` **Tags:** `[POWER]`, `[SHORT]`, `[INTIMIDATION]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_SET]`.  
  * **Insulation:** 30\.  
  * **Exposure:** 40% (Legs).  
  * **Heat Stress:** 40\.  
* **V7 State Mechanics:**  
  * **Authority:** Grants **\+2 WILL**. Looks professional, but sexy.  
  * **Sit Check:** It is very short when seated. High **Voyeur** appeal.  
* **Narrative Hook:** "It says 'I am the CEO,' but also 'I am going to the after-party.'"

### **ITEM 08: THE WRAPPER (Velvet Wrap Dress)**

**ID:** `item_body_velvet` **Tags:** `[ELEGANT]`, `[WARM]`, `[SOFT]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_SET]`.  
  * **Insulation:** 50\.  
  * **Exposure:** 20% (Adjustable neckline).  
  * **Heat Stress:** 60\.  
* **V7 State Mechanics:**  
  * **Tactile:** \+Affinity with **\[HEART\]** NPCs (Huggable fabric).  
  * **The Knot:** If the sash comes undone (Grapple/Snag), the dress opens completely.  
* **Narrative Hook:** "Heavy, crushed velvet. It feels like wearing a very expensive curtain."

## **IV. THE NIGHTLIFE TIER (High Risk)**

### **ITEM 09: THE BAIT (Bodycon Dress)**

**ID:** `item_body_bodycon` **Tags:** `[TIGHT]`, `[REVEALING]`, `[HIGH_VISIBILITY]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_SET]`.  
  * **Insulation:** 20\.  
  * **Exposure:** 50% (Skin) / 100% (Silhouette).  
  * **Heat Stress:** 60 (Synthetic).  
* **V7 State Mechanics:**  
  * **Foundation Sync:** **CRITICAL**. `[VPL]` is a major penalty here.  
  * **Ride Up:** Requires **ACT \[Adjust\]** every 10 turns or gains `[RISQUE]` tag.  
* **Narrative Hook:** "Fabric that clings like a second skin. It asks for attention and refuses to apologize."

### **ITEM 10: THE GODDESS (Silk Gown)**

**ID:** `item_body_gown` **Tags:** `[LUXURY]`, `[DELICATE]`, `[HIGH_GRACE]`.

* **V7 Environmental Data:**  
  * **Layering:** `[REPLACES_SET]`.  
  * **Insulation:** 10\.  
  * **Exposure:** 70% (Backless/Slit).  
  * **Heat Stress:** 10\.  
* **V7 State Mechanics:**  
  * **Stain Risk:** One drop of wine ruins it (`[RUINED]` tag).  
  * **Flow:** \+2 **\[GRACE\]** when moving.  
* **Narrative Hook:** "Emerald liquid. Walking is a risk; sitting is a negotiation."

## **V. THE SPECIALTY TIER (Fetish & Home)**

### **ITEM 11: THE FANTASY (Latex Catsuit)**

**ID:** `item_body_latex` **Tags:** `[FETISH]`, `[NOISE]`, `[MAX_VISIBILITY]`.

* **V7 Environmental Data:**  
  * **Insulation:** 100 (Air tight).  
  * **Exposure:** 0% (Skin) / 100% (Silhouette).  
  * **Heat Stress:** **100 (CRITICAL)**.  
* **V7 State Mechanics:**  
  * **Vacuum Seal:** \-5 Vitality per turn due to overheating.  
  * **Squeak:** **Noise Level 10**. Stealth is impossible.  
* **Narrative Hook:** "Liquid black shine. The world is muffled, but your heartbeat is deafening."

### **ITEM 12: THE COCOON (Fleece Onesie)**

**ID:** `item_body_onesie` **Tags:** `[HOME]`, `[UNFLATTERING]`, `[COMFORT_MAX]`.

* **V7 Environmental Data:**  
  * **Insulation:** 80\.  
  * **Exposure:** 0%.  
  * **Heat Stress:** 50\.  
* **V7 State Mechanics:**  
  * **Anti-Gaze:** Sets **Visibility** to 0\. Removes "Sexual Object" status from NPCs.  
  * **Recharge:** \+2 **Composure** regen per turn at Home.  
* **Narrative Hook:** "It has animal ears on the hood. You look ridiculous and you don't care."

### **ITEM 13: THE EMERGENCY (Bath Towel)**

**ID:** `item_body_towel` **Tags:** `[VULNERABLE]`, `[TIME_LIMIT]`, `[FAUX_PAS]`.

* **V7 Environmental Data:**  
  * **Insulation:** 10\.  
  * **Exposure:** 80%.  
* **V7 State Mechanics:**  
  * **The Slip:** 20% chance per turn of **Total Exposure**. Must use one hand to hold it (`Restriction: 10`).  
* **Narrative Hook:** "Terrycloth panic. You clutch the knot at your chest. You are one sneeze away from nudity."


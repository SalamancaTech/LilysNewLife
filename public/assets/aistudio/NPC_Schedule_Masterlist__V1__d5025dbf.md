## **NPC Schedule Masterlist (V1)**

This document tracks the location of all 39 key NPCs across the 5 time segments. This will be used to populate the world and trigger events.

* **home\_lily / home\_mitch / home\_ashley:** The character's private house.  
* **home\_apt\_feely:** "Feely Arms" Apartments. The non-visitable home for most NPCs.  
* **\[LocationID\]:** A specific sub-location where the character is scheduled to be.  
* **TBD (Visitor):** A free slot where this character could visit another location.

### **Global Logic Rule: Coffee Shop Customers**

* During any given time segment, any character whose schedule is **home\_apt\_feely** or **TBD (Visitor)** is considered part of the "Customer Pool" and can appear at **work\_coffee\_tables** as a visitor.

### **I. Main Cast**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Mitch** | home\_mitch | home\_mitch | TBD (Work?) | home\_mitch | home\_mitch |
| **Ashley** | home\_ashley | home\_ashley | home\_ashley | TBD (Visitor) | home\_ashley (Streaming) |

### **II. Work (Coffee Shop)**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Veronica** | work\_coffee\_counter | work\_coffee\_counter | work\_coffee\_counter | work\_coffee\_counter | home\_apt\_feely |
| **Jax** | work\_coffee\_counter | work\_coffee\_counter | work\_coffee\_counter | work\_coffee\_counter | TBD (Visitor) |
| **Aric** | home\_apt\_feely | home\_apt\_feely | school\_campus\_business | work\_coffee\_tables | work\_coffee\_tables |

### **III. Commerce (Boutique & Pawn Shop)**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Tiffany** | home\_apt\_feely | shop\_boutique\_floor | shop\_boutique\_floor | shop\_boutique\_floor | TBD (Visitor) |
| **Marcus** | home\_apt\_feely | shop\_boutique\_fitting | shop\_boutique\_fitting | shop\_boutique\_fitting | home\_apt\_feely |
| **Sally** | home\_apt\_feely | shop\_pawn\_counter | shop\_pawn\_counter | shop\_pawn\_counter | home\_apt\_feely |
| **Dorian** | home\_apt\_feely | shop\_pawn\_floor | shop\_pawn\_floor | shop\_pawn\_floor | home\_apt\_feely |

### **IV. Nightlife (Club & Bar)**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Alistair** | club\_sud\_entrance | home\_apt\_feely | home\_apt\_feely | club\_sud\_entrance | club\_sud\_entrance |
| **Roxy** | home\_apt\_feely | school\_campus\_business | school\_campus\_business | club\_sud\_dancefloor | club\_sud\_dancefloor |
| **Cora** | home\_apt\_feely | TBD | TBD | club\_sud\_dj\_booth | club\_sud\_dj\_booth |
| **The Agent** | home\_apt\_feely | TBD | TBD | club\_sud\_bar | club\_sud\_bar |
| **Silas** | home\_apt\_feely | home\_apt\_feely | bar\_sf\_counter | bar\_sf\_counter | bar\_sf\_counter |
| **Daliah** | home\_apt\_feely | TBD | bar\_sf\_counter | bar\_sf\_counter | bar\_sf\_counter |
| **Damian** | home\_apt\_feely | TBD | bar\_sf\_counter | bar\_sf\_counter | bar\_sf\_counter |
| **Helena** | hub\_transit\_platforms | hub\_transit\_platforms | hub\_transit\_platforms | bar\_sf\_bathroom | bar\_sf\_bathroom |

### **V. Gym & Pool**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Tristan** | gym\_pool\_floor | gym\_pool\_floor | home\_apt\_feely | club\_sud\_vip | club\_sud\_vip |
| **Simone** | gym\_pool\_studio | gym\_pool\_studio | gym\_pool\_studio | home\_apt\_feely | club\_sud\_vip |
| **Coach Elara** | home\_apt\_feely | gym\_pool\_pooldeck | gym\_pool\_pooldeck | gym\_pool\_pooldeck | home\_apt\_feely |
| **Zachary** | home\_apt\_feely | gym\_pool\_pooldeck | gym\_pool\_pooldeck | gym\_pool\_pooldeck | home\_apt\_feely |
| **Kwame** | gym\_pool\_floor | gym\_pool\_floor | home\_apt\_feely | club\_sud\_vip | club\_sud\_vip |
| **Nia** | gym\_pool\_pooldeck | gym\_pool\_pooldeck | gym\_pool\_pooldeck | gym\_pool\_pooldeck | gym\_pool\_pooldeck |
| **Elana** | TBD | gym\_pool\_jacuzzi | gym\_pool\_jacuzzi | gym\_pool\_jacuzzi | TBD (Visitor) |

### **VI. Social & Entertainment Hubs**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Esther** | home\_apt\_feely | hub\_diner | hub\_diner | hub\_diner | hub\_diner |
| **Benji** | diner\_kitchen | diner\_kitchen | home\_apt\_feely | diner\_kitchen | diner\_kitchen |
| **The Loner** | home\_apt\_feely | home\_apt\_feely | home\_apt\_feely | home\_apt\_feely | diner\_corner\_booth |
| **Cassian** | home\_apt\_feely | diner\_main\_floor | diner\_main\_floor | diner\_main\_floor | club\_sud\_vip |
| **Nova** | home\_apt\_feely | diner\_main\_floor | diner\_main\_floor | diner\_main\_floor | club\_sud\_vip |
| **Rhiannon** | home\_apt\_feely | home\_apt\_feely | theater\_projection\_booth | theater\_projection\_booth | theater\_projection\_booth |
| **Oscar** | home\_apt\_feely | home\_apt\_feely | theater\_lobby | theater\_lobby | theater\_lobby |

### **VII. Outdoor & Hazard Zones**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Ramone** | hub\_transit\_platforms | hub\_transit\_platforms | hub\_transit\_platforms | hub\_transit\_platforms | hub\_transit\_platforms |
| **The Shadow** | (Hazard) | (Hazard) | (Hazard) | (Hazard) | (Hazard) |
| **Fern** | park\_caretaker\_shack | park\_caretaker\_shack | park\_caretaker\_shack | park\_caretaker\_shack | home\_apt\_feely |
| **Jasper** | TBD | park\_entrance | park\_entrance | park\_entrance | TBD |
| **Ranger Elias** | park\_trail\_main | park\_trail\_main | park\_trail\_main | park\_trail\_main | home\_apt\_feely |
| **Ranger Skye** | park\_entrance | park\_entrance | park\_entrance | bar\_sf\_counter | bar\_sf\_counter |
| **The Roughneck** | (Hazard) | (Hazard) | (Hazard) | (Hazard) | (Hazard) |
| **Brock** | home\_apt\_feely | hazard\_factory | hazard\_factory | home\_apt\_feely | home\_apt\_feely |
| **Vic** | home\_apt\_feely | hazard\_factory | hazard\_factory | home\_apt\_feely | home\_apt\_feely |
| **Jeb** | home\_apt\_feely | hazard\_factory | hazard\_factory | home\_apt\_feely | home\_apt\_feely |
| **Duke** | home\_apt\_feely | hazard\_factory | hazard\_factory | bar\_sf\_counter | bar\_sf\_counter |

### **VIII. University (Faculty & Students)**

| Character | Dawn | Morning | Day | Evening | Night |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Dr. Ayan** | home\_apt\_feely | school\_campus\_business | school\_campus\_business | school\_campus\_business\_office | home\_apt\_feely |
| **Ravi** | home\_apt\_feely | school\_campus\_business | school\_campus\_business | TBD (Visitor) | home\_apt\_feely |
| **Isabelle** | home\_apt\_feely | school\_campus\_business | school\_campus\_business | TBD (Visitor) | home\_apt\_feely |
| **Miss McAdams** | home\_apt\_feely | school\_campus\_art | school\_campus\_art | school\_campus\_art\_office | home\_apt\_feely |
| **Leo** | home\_apt\_feely | school\_campus\_art | school\_campus\_art | TBD (Visitor) | home\_apt\_feely |
| **Maya** | home\_apt\_feely | school\_campus\_art | school\_campus\_art | TBD (Visitor) | home\_apt\_feely |
| **Finn** | home\_apt\_feely | home\_apt\_feely | school\_campus\_art | work\_coffee\_tables | work\_coffee\_tables |
| **Coach Madeline** | home\_apt\_feely | school\_wrestling\_coach\_office | school\_wrestling\_coach\_office | school\_wrestling\_coach\_office | home\_apt\_feely |
| Jace |  |  |  |  |  |
| **Jace** | home\_apt\_feely | school\_wrestling\_mat | school\_wrestling\_mat | school\_wrestling\_mat | home\_apt\_feely |
| **Kyler** | home\_apt\_feely | school\_wrestling\_mat | school\_wrestling\_mat | school\_wrestling\_mat | home\_apt\_feely |
| **"Bear" (Thomas)** | home\_apt\_feely | school\_wrestling\_mat | school\_wrestling\_mat | school\_wrestling\_mat | home\_apt\_feely |


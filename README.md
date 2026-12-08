# QA Audit Flow – Interactive Walkthrough

An animated, self-guided walkthrough of the Customer Support QA audit process: from QA audit, through TL review and dispute, to coaching, action plan and agent acknowledgment. Orange badges flag 10 process gaps, each with a proposed fix.

## Run it
No installation or internet connection needed.
1. Unzip the folder.
2. Open `index.html` in any modern browser (Edge, Chrome, Firefox, Safari).

## Use it
- **Play** runs the tour automatically (11 stops, about 2:45).
- **Back / Next** or the arrow keys move between stops. **Space** plays or pauses.
- Click any box in the diagram to jump to that step.
- At the decision step, choose **YES** (dispute) or **NO** (coaching).
- Untick **Show gap badges** for a clean view of the flow.

## Structure
```
QA-Audit-Flow/
├── index.html      Page layout
├── css/styles.css  Visual styling (Equinix colours)
├── js/data.js      All content: steps, gaps, fixes, diagram layout
├── js/app.js       Diagram rendering and walkthrough logic
└── README.md
```
To change wording, gaps or fixes, edit `js/data.js` only.

## Source
The diagram follows the hand-drawn QA Audit Flow; the text follows the process brief.
Author: Maria Pytlak, QA Team, Customer Support.

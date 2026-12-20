export const projects = [
  {
    "id": "web-1",
    "name": "SpendWise",
    "type": "Web app",
    "caption": "Expense tracker",
    "color": "#ff602f",
    "link": "/web/spendwise",
    "role": "Frontend Engineering & UX Flow Design",
    "tools": [
      "React",
      "Next.js",
      "Tailwind CSS",
      "Lucide Icons",
      "LocalStorage API"
    ],
    "liveUrl": "https://spendwise-flax-sigma.vercel.app/",
    "previewImage": "/assets/spendwise-screen.jpg",
    "previewAlt": "SpendWise dashboard with monthly balances and a cash-flow chart",
    "intro": "Where did the money go? SpendWise puts the answer next to the transaction form.",
    "process": "I organized transactions by account and category, then put the resulting cash flow and balances on one dashboard. The ledger keeps the individual entries available whenever a total needs explaining.",
    "result": "The dashboard shows what came in, what went out, and how much remained. The monthly chart makes changes in cash flow easier to compare."
  },
  {
    "id": "design-1",
    "name": "Piku",
    "type": "UI/UX design",
    "caption": "Smart parking",
    "color": "#94bcff",
    "link": "/design/piku",
    "role": "Lead UI/UX & Interaction Designer",
    "tools": [
      "Figma",
      "AutoLayout 5.0",
      "Design Systems",
      "Prototyping"
    ],
    "coverImage": "/assets/piku-white.webp",
    "intro": "A parking app for the two hard parts of a mall visit. Find a free space on the way in and find your car on the way out.",
    "process": "The prototype shows occupancy before arrival. Drivers can reserve a bay on a floor plan and return to a saved location even when the rows look identical.",
    "result": "The prototype links availability, reservation details, and navigation to the assigned bay in one flow."
  },
  {
    "id": "web-5",
    "name": "Qultura",
    "type": "Mobile app",
    "group": "app",
    "caption": "Creative culture platform",
    "color": "#ffd367",
    "link": "/web/qultura",
    "role": "End-to-End Frontend Engineering & Editorial UI Design",
    "tools": [
      "JavaScript",
      "Tailwind CSS",
      "Responsive Media Grid",
      "Vercel",
      "Mobile-First Editorial"
    ],
    "liveUrl": "https://qultura-gamma.vercel.app/",
    "previewImage": "/assets/qultura-screen.jpg",
    "previewAlt": "Qultura home screen featuring Studio Genta and artwork filters",
    "intro": "A mobile platform for discovering independent artists and their work.",
    "process": "The home feed pairs a featured artist and a short profile with work organized by medium. Search and the category tabs give visitors a direct way to explore."
  },
  {
    "id": "design-2",
    "name": "Quokka App",
    "type": "UI/UX design",
    "caption": "Focus companion",
    "color": "#ffa4bc",
    "link": "/design/quokka",
    "role": "Lead Product & Visual Identity Designer",
    "tools": [
      "Figma",
      "Adobe Illustrator",
      "Vector Crafting",
      "Mockup Staging"
    ],
    "coverImage": "/assets/quokka-ui-white.webp",
    "intro": "A quiet companion for people using the Quokka Band to set aside time for focused work.",
    "process": "The home screen gives the focus session the most space. A separate device view shows pairing and battery status, with the main controls within reach of one thumb."
  },
  {
    "id": "web-2",
    "name": "Dynamic Pricing",
    "type": "Web app",
    "caption": "Pricing simulator",
    "color": "#ac9aff",
    "link": "/web/dynamic-pricing",
    "role": "Frontend Engineering & Algorithmic Modeling",
    "tools": [
      "TypeScript",
      "Tailwind CSS",
      "Data Visualization",
      "Lucide Icons",
      "Client Math Engine"
    ],
    "liveUrl": "https://dynamic-pricing-puce.vercel.app/",
    "previewImage": "/assets/dynamic-pricing-screen.jpg",
    "previewAlt": "Dynamic Pricing simulator with pricing controls and a revenue projection chart",
    "previewWidth": 740,
    "intro": "A pricing sandbox for seeing what a discount does to margin and sales volume.",
    "process": "I modeled demand, time of day, day type, and special events as separate controls. Changing an input updates the price breakdown and revenue projection alongside it.",
    "result": "The simulator shows the starting price and each adjustment, so users can trace what changed the final price."
  },
  {
    "id": "data-4",
    "name": "KirimLaju",
    "type": "Data analytics",
    "caption": "Logistics performance",
    "color": "#a0cbbb",
    "link": "/data/kirimlaju",
    "role": "Data analysis & dashboard development",
    "tools": ["Python", "CSV", "TypeScript", "Astro"],
    "metrics": "4,000 Shipments • 80 Routes • 3 Service Levels",
    "intro": "Which shipping lanes carry the most volume, and where do deliveries miss their estimated date?",
    "process": "I joined shipments to routes and grouped them by pickup month and service. The dashboard compares shipment volume, delivery outcomes, and on-time rates by route. On-time rates use deliveries with both an actual and an estimated delivery date."
  },
  {
    "id": "data-5",
    "name": "Gayanara",
    "type": "Data analytics",
    "caption": "Fashion retail analytics",
    "color": "#efbbad",
    "link": "/data/gayanara",
    "role": "Data analysis & dashboard development",
    "tools": ["Python", "CSV", "TypeScript", "Astro"],
    "metrics": "3,000 Orders • 300 Products • 10 Brands",
    "intro": "Which categories and brands contribute the most to Gayanara’s fashion sales?",
    "process": "I joined delivered orders to their line items and product catalog. The dashboard tracks gross merchandise sales, units, and distinct orders across months. Selecting a category switches the breakdown to the brands selling within it."
  },
  {
    "id": "data-1",
    "name": "RFM Segmentation",
    "type": "Data analytics",
    "caption": "Customer analysis",
    "color": "#a3d6ac",
    "link": "/data/rfm-segmentation",
    "role": "Lead Data Analyst & Business Intelligence Specialist",
    "tools": [
      "Python",
      "Pandas",
      "Scikit-Learn",
      "PostgreSQL",
      "Tableau",
      "Jupyter"
    ],
    "metrics": "124K+ Trx • 4 Clusters • -18.4% Churn",
    "intro": "An analysis of 124,500+ e-commerce transactions across 18 months.",
    "process": "I grouped customers by how recently they bought, how often they returned and how much they spent. Four clusters separated loyal customers from high spenders at risk of leaving, so each could receive a different retention offer."
  },
  {
    "id": "web-3",
    "name": "Planner Porto",
    "type": "Web app",
    "caption": "Planning workspace",
    "color": "#ff9464",
    "link": "/web/planner-porto",
    "role": "Frontend Engineering & State Architecture",
    "tools": [
      "JavaScript",
      "Vue",
      "Tailwind CSS",
      "LocalStorage API",
      "Drag & Drop"
    ],
    "liveUrl": "https://planner-porto.vercel.app/",
    "previewImage": "/assets/planner-porto-screen.jpg",
    "previewAlt": "Planner Porto workspace in the weekly calendar view",
    "previewWidth": 1120,
    "intro": "A workspace for collecting project ideas and laying out the week.",
    "process": "I gave the board and calendar their own views. The planner has month, week, and day layouts so a team can move from a broad schedule to a specific day."
  },
  {
    "id": "design-3",
    "name": "Quokka Brand",
    "type": "Brand identity",
    "caption": "Visual identity",
    "color": "#ffe28d",
    "link": "/design/quokka-brand",
    "role": "Lead Product & Visual Identity Designer",
    "tools": [
      "Figma",
      "Adobe Illustrator",
      "Vector Crafting",
      "Mockup Staging"
    ],
    "coverImage": "/assets/quokka-totebag.jpg",
    "intro": "One friendly character for a small vinyl sticker and a full canvas tote.",
    "process": "I built the character as a vector silhouette, then tested the outline on die-cut vinyl and 10 oz canvas. Simplifying the edges kept the face readable at both sizes."
  },
  {
    "id": "data-2",
    "name": "Revenue Forecast",
    "type": "Data analytics",
    "caption": "Inventory planning",
    "color": "#a1c8ff",
    "link": "/data/market-forecasting",
    "role": "Lead Forecasting & Quantitative Data Analyst",
    "tools": [
      "Python",
      "Prophet",
      "Statsmodels",
      "SQL",
      "Power BI",
      "Pandas"
    ],
    "metrics": "94.2% Acc • 3.2M Units • -32% Stockout",
    "intro": "A retail forecast linking demand, revenue and replenishment decisions.",
    "process": "I used three years of sales history to separate the baseline trend from payday and shopping festival spikes. Comparing the projections against a held-out year helped set reorder points for products with different lead times."
  },
  {
    "id": "web-4",
    "name": "Quokka NFC",
    "type": "Mobile app",
    "group": "app",
    "caption": "Wearable companion",
    "color": "#f1a6d1",
    "link": "/web/quokka",
    "role": "Frontend Developer (Mobile Web Application)",
    "tools": [
      "JavaScript",
      "Tailwind CSS",
      "Responsive Web APIs",
      "Vercel",
      "Mobile-First UI"
    ],
    "liveUrl": "https://quokka-frontend.vercel.app/",
    "previewImage": "/assets/quokka-nfc-screen.jpg",
    "previewAlt": "Quokka welcome screen prompting the visitor to connect a bracelet",
    "coverImage": "/assets/quokka-ui-white.webp",
    "intro": "A mobile web interface that pairs with a Quokka bracelet using NFC.",
    "process": "The interface distinguishes waiting, reading, success and retry states. Scan controls sit near the bottom of the screen so the user can hold the phone and reach them with one hand.",
    "result": "The demo shows the pairing entry point. To try the physical tap, open the demo on a compatible phone with the Quokka device."
  },
  {
    "id": "data-3",
    "name": "Funnel Attribution",
    "type": "Data analytics",
    "caption": "Marketing attribution",
    "color": "#94d9ce",
    "link": "/data/funnel-attribution",
    "role": "Lead Growth Analyst & Data Engineer",
    "tools": [
      "Google BigQuery",
      "SQL",
      "Python",
      "Metabase",
      "D3.js",
      "Plotly"
    ],
    "metrics": "3.8x ROAS • $450K Shift • -14.2% CAC",
    "intro": "Which channels helped a sale before the final click?",
    "process": "I mapped 650,000+ interactions across paid social, search, email and messaging. Comparing Markov chains and Shapley values with last-click attribution showed where early interactions influenced a sale."
  }
];

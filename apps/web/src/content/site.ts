import type { Crop } from "@/lib/crop";
import type { Shot } from "@/components/devices/Browser";

/*
 * All site copy lives here. Voice: plain, direct, specific. Every claim answers one of three
 * questions a business owner asks: will this make me money, save me time, or save me money?
 * No invented numbers: results only go in once a client has given them to us.
 */

export const company = {
  name: "Christus Veritas Technologies",
  short: "CVT",
  meaning: "Christ is Truth",
  location: "Mutare, Zimbabwe",
  website: "christusveritastech.co.zw",
  whatsapp: "", // TODO: CVT WhatsApp number, e.g. "263770000000"
  bio: "We build apps, websites and business systems that bring in sales and cut out busywork. Based in Mutare, Zimbabwe.",
  clients: ["WD Logistics", "Forest Creek"],
};

export const whatsappHref = company.whatsapp ? (`https://wa.me/${company.whatsapp}` as const) : ("#" as const);

/** The three things every client is really buying. Used on the home page and in case studies. */
export type Goal = "money" | "time" | "cost";
export const goals: Record<Goal, { label: string; title: string; body: string }> = {
  money: {
    label: "Make more money",
    title: "Get found. Get booked. Get paid.",
    body: "A website that turns a Google search into a booking. An app that lets regulars order without phoning you. Every new way in is another sale you didn't have to chase.",
  },
  time: {
    label: "Save time",
    title: "Get your hours back.",
    body: "Trip sheets, stock books, booking diaries, end-of-day sums. We turn the work your team repeats every day into a few taps, so people can get on with the job.",
  },
  cost: {
    label: "Save money",
    title: "Stop the quiet leaks.",
    body: "When every sale, every trip and every item of stock is on record, money stops slipping through the cracks. You see where it goes, and you see it the same day.",
  },
};

export type Device = "iphone" | "galaxy";
type Screen = { src: string; caption: string };
/** A walkthrough step, illustrated by a phone screen (`screen`) or a desktop shot (`shot`). */
type Row = { title: string; body: string; points: string[]; screen?: number; shot?: number };

export type Project = {
  slug: string;
  name: string;
  kind: "client" | "product";
  /** Short label on cards, e.g. "Point of sale". */
  tag: string;
  /** The outcome in one line. Used as the case study headline. */
  line: string;
  summary: string;
  meta: [string, string][];
  problem: string;
  solution: string;
  /** What the software changes, framed by goal. No made-up numbers. */
  outcomes: { goal: Goal; title: string; body: string }[];
  /** Screen-by-screen walkthrough (only when we have screenshots). */
  rows: Row[];
  /** "What this means for your business" closer. */
  forYou: string;
  bg: string;
  hero?: Device;
  crop?: Crop;
  /** Phone screenshots (products). */
  screens: Screen[];
  /** Desktop screenshots (client websites and systems), in browser frames. */
  shots: Shot[];
};

const s = (dir: string, files: [string, string][]): Screen[] => files.map(([f, caption]) => ({ src: `/portfolio/${dir}/${f}`, caption }));
const d = (dir: string, part: string, size: [number, number], files: [string, string][]): Shot[] =>
  files.map(([f, caption]) => ({ src: `/work/${dir}/${f}.webp`, caption, part, w: size[0], h: size[1] }));

const fcSite = d("forest-creek", "Guest website", [1600, 1000], [
  ["site-home", "Home page: the lodge, the Vumba and a booking button that never leaves the screen"],
  ["site-booking", "Booking calendar with what's free and the price of every night"],
  ["site-concierge", "The Forest Creek Guide, an AI concierge that answers guests in seconds"],
  ["site-rooms", "Rooms with photos, beds and nightly rates"],
  ["site-property", "Property page with photos, prices and what's included"],
  ["site-experiences", "Experiences guests can add to their stay"],
]);
const fcAdmin = d("forest-creek", "Admin system", [1600, 1000], [
  ["admin-today", "Front desk: today's check-ins, check-outs and how the lodge is performing"],
  ["admin-bookings", "Every booking with its payment status"],
  ["admin-booking", "One booking: the stay, the guest, payments and the invoice"],
  ["admin-availability", "Availability across every room, night by night"],
  ["admin-reports", "Reports: money received, occupancy and rates"],
  ["admin-chats", "Guest chats from the website and WhatsApp in one inbox"],
]);
const wdSite = d("wd-logistics", "Company website", [1389, 868], [
  ["site-home", "Home page with a same-day quote form above the fold"],
  ["site-services", "Services: full loads, part loads, bulk and abnormal loads"],
  ["site-about", "About page: the trucks, the team and the promise"],
]);
const wdSystem = d("wd-logistics", "Management system", [1389, 868], [
  ["system-dashboard", "Dashboard: active trucks, trips, revenue and overdue invoices"],
  ["system-fleet", "Fleet: every truck with its trips, revenue, costs and profit"],
  ["system-trips", "Trips by status, with mileage and revenue"],
  ["system-invoices", "Invoices: paid, part-paid and outstanding"],
  ["system-reports", "Reports: top customers and expenses by category"],
  ["system-drivers", "Drivers: who's active and who's doing the most trips"],
  ["system-inventory", "Inventory: spare parts, stock value and low-stock alerts"],
]);

export const projects: Project[] = [
  {
    slug: "forest-creek",
    name: "Forest Creek",
    kind: "client",
    tag: "Website + booking system",
    line: "Guests find the lodge, pick their nights and book online.",
    summary: "Forest Creek is an eco-retreat in the Vumba highlands outside Mutare. We built the guest website, with live availability and an AI concierge, and the admin system the team uses to run bookings, payments and guest chats.",
    meta: [["Client", "Forest Creek Lodge"], ["Built", "Website + admin system"], ["Includes", "AI guest concierge"], ["Where", "Vumba, Zimbabwe"]],
    problem: "Travellers decide fast. If they can't see the rooms, check their dates and book in one sitting, they book somewhere else. Behind the scenes, the team needs to know who's arriving, who has paid and which rooms are free, without phoning around or flipping through a diary.",
    solution: "A website that shows the lodge the way it deserves, with a booking calendar that shows live prices and an AI guide that answers guests at any hour. Behind it, an admin system with the front desk, bookings, payments, availability, reports and every guest conversation in one place.",
    outcomes: [
      { goal: "money", title: "Bookings at any hour", body: "Guests pick their dates, see the full price and book in one sitting, including the ones planning their trip at midnight." },
      { goal: "time", title: "Questions answered for you", body: "The AI guide handles the questions guests always ask, like directions, rooms and what's nearby, so the team isn't repeating themselves all day." },
      { goal: "cost", title: "Every deposit accounted for", body: "Each booking shows whether it's unpaid, deposit paid or paid in full, so money doesn't slip through the cracks." },
    ],
    rows: [
      { title: "A first impression that sells the stay.", body: "Big photography, the Vumba setting and a 'Book your stay' button that follows the guest down the page.", points: ["Room rates shown up front", "Stay over or come for the day", "Ask the Guide from any page"], shot: 0 },
      { title: "Pick the nights, see the price.", body: "A calendar that shows what's free and what each night costs, then adds up the stay before the guest commits.", points: ["Live availability", "Price for every night", "Deposit terms shown before paying"], shot: 1 },
      { title: "A guide that never sleeps.", body: "The Forest Creek Guide answers guests in seconds: what's free, what it costs, what's nearby and how to get there.", points: ["Answers at any hour", "Knows the rooms and prices", "The team can step in any time"], shot: 2 },
      { title: "The front desk on one screen.", body: "Who's checking in, who's leaving, who's in the house, and how the lodge is doing this month.", points: ["Check-ins and check-outs", "Occupancy and nightly rates", "Revenue for the period"], shot: 6 },
      { title: "Every booking, every payment.", body: "Filter by booked, deposit paid, paid in full or needs attention, and open any booking for the full story.", points: ["Payment status on every booking", "Export to CSV", "Group bookings"], shot: 7 },
      { title: "Every guest conversation in one inbox.", body: "Messages from the website and WhatsApp land in one place, with the guide's answers next to the team's replies.", points: ["Website and WhatsApp chats", "See what the guide already said", "Reply from one screen"], shot: 11 },
    ],
    forYou: "Lodges, guest houses, clinics, salons, schools: if people book time or space with you, we can build the site that fills your diary and the system that keeps it straight.",
    bg: "#0F2A22",
    screens: [],
    shots: [...fcSite, ...fcAdmin],
  },
  {
    slug: "wd-logistics",
    name: "WD Logistics",
    kind: "client",
    tag: "Website + fleet system",
    line: "A website that wins loads, and a system that runs the fleet.",
    summary: "WD Logistics is a road freight company based in Mutare. We built the website where customers ask for quotes, and the management system the office uses to run trucks, trips, drivers, invoices and spare parts.",
    meta: [["Client", "WD Logistics"], ["Built", "Website + management system"], ["Covers", "Fleet, trips, invoices, stock"], ["Platform", "Web"]],
    problem: "A haulage business lives on two things: winning the next load, and knowing whether each truck is actually making money. When quotes come in by phone and the numbers behind every truck, trip and invoice live in different places, both get harder.",
    solution: "Two pieces that work together. A website that shows what WD hauls and takes quote requests from the home page. And a management system that tracks every truck, trip, driver, invoice and spare part, with profit and loss worked out per truck.",
    outcomes: [
      { goal: "money", title: "Quote requests, any time", body: "Customers ask for a quote from the home page or on WhatsApp, without hunting for a number or waiting for office hours." },
      { goal: "cost", title: "Profit and loss per truck", body: "Revenue and expenses sit against each vehicle, so it's clear which trucks are earning and which are costing." },
      { goal: "time", title: "Who owes what, at a glance", body: "Paid, part-paid and overdue invoices are on screen, so nobody digs through files to find out who still owes money." },
    ],
    rows: [
      { title: "Quotes from the first screen.", body: "The home page leads with the trucks and a quote form, so a customer can ask for a price without picking up the phone.", points: ["Quote form on the home page", "Full load, part load and bulk", "WhatsApp for quick questions"], shot: 0 },
      { title: "The whole business on one screen.", body: "Trucks on the road, trips this month, revenue and overdue invoices, with revenue charted against expenses.", points: ["Active trucks and trips", "Revenue against expenses", "Overdue invoices flagged"], shot: 3 },
      { title: "Every truck earns its place.", body: "Mileage, driver, trips, revenue and costs for each vehicle side by side, with profit or loss worked out for you.", points: ["Driver assigned to each truck", "Revenue and costs per vehicle", "Export to PDF"], shot: 4 },
      { title: "Know who owes you.", body: "Every invoice with what's been paid and what's still outstanding, plus customer and supplier payments.", points: ["Paid, part-paid and sent", "Outstanding totals", "Customer and supplier payments"], shot: 6 },
      { title: "Reports without a spreadsheet.", body: "Top customers by value and spending by category, ready when you need them.", points: ["Top customers", "Expenses by category", "Financial and fleet reports"], shot: 7 },
    ],
    forYou: "If your business moves goods, people or equipment, we can build the website that brings the work in and the system that shows you what each job is really worth.",
    bg: "#EEF6EA",
    screens: [],
    shots: [...wdSite, ...wdSystem],
  },
  {
    slug: "smm-pos",
    name: "SMM POS",
    kind: "product",
    tag: "Point of sale",
    line: "A till that keeps selling when the power and the network don't.",
    summary: "A point of sale for phone and accessory shops. It runs on Android, works offline, and takes cash, EcoCash and OneMoney on one screen.",
    meta: [["Type", "Point of sale"], ["Platform", "Android"], ["Payments", "Cash, EcoCash, OneMoney"], ["Works", "Online and offline"]],
    problem: "Small shops lose money in quiet ways. A sale goes unrecorded because the network dropped. Stock walks out the door and nobody notices until month end. Cash and EcoCash end up in the same notebook, and the numbers never quite add up.",
    solution: "A till built for how shops here actually run. It keeps selling offline, syncs when the connection comes back, and records every payment against the item that was sold.",
    outcomes: [
      { goal: "money", title: "No sale lost to a power cut", body: "The till keeps working through load shedding and bad signal, so customers aren't left waiting at the counter." },
      { goal: "cost", title: "Stock you can account for", body: "Every item sold comes off the count. Low stock is flagged before you run out, and anything missing shows up the same day." },
      { goal: "time", title: "Cash-up in minutes", body: "Today's takings are already added up and split by cash and mobile money. No calculator, no notebook." },
    ],
    rows: [
      { title: "Sell even when the internet drops.", body: "Every till works offline and syncs when the connection is back, so a power cut or a dead network never stops a sale.", points: ["Products, stock counts and SKUs on one screen", "Low-stock flags before you run out", "Search by name or SKU"], screen: 0 },
      { title: "Every way your customers pay.", body: "Cash in USD, EcoCash and OneMoney on one checkout, with the change worked out for you.", points: ["Quick cash amounts and change due", "Discounts applied at the till", "One tap to charge"], screen: 1 },
      { title: "Know where every dollar went.", body: "Today's revenue split by cash and mobile money, with every receipt numbered and listed.", points: ["Revenue compared with last week", "Sales, items sold and average sale", "Every transaction with its payment method"], screen: 2 },
    ],
    forYou: "Run a shop, a pharmacy, a hardware store or a restaurant? We can set up a till like this with your products, your payment methods and your branding.",
    bg: "#E8EEFF",
    hero: "galaxy",
    crop: { x: 283, y: 118, w: 514 },
    shots: [],
    screens: s("pos", [["01-point-of-sale.png", "Point of sale, offline ready"], ["02-current-sale.png", "Checkout with every payment method"], ["03-sales-history.png", "Sales history and daily revenue"]]),
  },
  {
    slug: "visualform",
    name: "VisualForm",
    kind: "product",
    tag: "AI design tool",
    line: "A professional flyer from one sentence.",
    summary: "Type what you're promoting and VisualForm designs the flyer in your brand colours, ready to post.",
    meta: [["Type", "Design tool"], ["Platform", "Mobile"], ["Uses", "AI design"], ["Output", "Ready-to-post flyers"]],
    problem: "Small businesses need fresh posts every week. A designer for every flyer is slow and expensive, and free templates all end up looking the same.",
    solution: "A design studio you talk to. Describe the promotion in one sentence, pick one of four layouts, and your logo and colours go on automatically.",
    outcomes: [
      { goal: "time", title: "Minutes, not days", body: "A flyer is ready before a designer would have replied to the brief." },
      { goal: "cost", title: "No designer on retainer", body: "Weekly promotions without a weekly design bill." },
      { goal: "money", title: "Promote more, sell more", body: "When a flyer takes minutes, you can advertise every special, every week." },
    ],
    rows: [
      { title: "One sentence in.", body: "Say what you're promoting in plain words. That's the whole brief.", points: ["No design skills needed", "Works from a phone", "Starts from your own words"], screen: 0 },
      { title: "Four layouts to pick from.", body: "The studio comes back with options. Ask for changes the way you'd ask a person.", points: ["Chat to adjust the design", "Four layouts per request", "Edit text and images"], screen: 1 },
      { title: "Your brand on every design.", body: "Logo, colours and fonts are saved once and used everywhere, so every post looks like it came from the same business.", points: ["Brand kit saved once", "Applied to every design", "Consistent across every post"], screen: 2 },
    ],
    forYou: "Want AI in your own product, or a tool that turns a slow job into a few taps? We've built it before, and we can build it for you.",
    bg: "#E6F7FF",
    hero: "iphone",
    crop: { x: 286, y: 112, w: 508 },
    shots: [],
    screens: s("visualform", [["visualform-1-landing.png", "One sentence in"], ["visualform-2-studio-chat.png", "Studio chat with four layouts"], ["visualform-3-my-brand.png", "Brand kit applied to every design"]]),
  },
  {
    slug: "designvantage",
    name: "DesignVantage",
    kind: "product",
    tag: "Design editor",
    line: "App Store screenshots in minutes, not a week of design work.",
    summary: "A tool for app makers. Drop in your screenshots, pick a style and export store-ready slides in every size.",
    meta: [["Type", "Design editor"], ["Platform", "Mobile"], ["For", "App makers"], ["Output", "Store-ready slides"]],
    problem: "Store screenshots sell an app, but making them means hours in design software for every device size and every update.",
    solution: "Projects, a slide editor and exports in every size the stores ask for, with a history of everything you've exported.",
    outcomes: [
      { goal: "time", title: "Hours back on every release", body: "Update a slide once and export every size in one go." },
      { goal: "cost", title: "No designer for every update", body: "The person shipping the app can make the store graphics too." },
      { goal: "money", title: "A store page that sells", body: "Good screenshots are what make people tap Install." },
    ],
    rows: [
      { title: "Every project in one place.", body: "Pick up where you left off, with each app's slides saved together.", points: ["Projects in progress at a glance", "Recent work first", "Start a new set in a tap"], screen: 0 },
      { title: "An editor that stays out of the way.", body: "Swap screenshots, change text and colours, and see the result as you go.", points: ["Live preview", "Text, colour and layout controls", "Built for a phone screen"], screen: 1 },
      { title: "Export and done.", body: "Every size the stores need, with a record of what was exported and when.", points: ["Export history", "Usage and quota tracking", "Ready for the App Store and Google Play"], screen: 2 },
    ],
    forYou: "Need an editor, a dashboard or a tool your team uses all day? This is that kind of software, and we'd build yours the same way.",
    bg: "#141414",
    hero: "iphone",
    crop: { x: 284, y: 114, w: 512 },
    shots: [],
    screens: s("designvantage", [["designvantage-01-home.png", "Projects in progress"], ["designvantage-02-editor.png", "Slide editor"], ["designvantage-03-exports.png", "Export history and quota"]]),
  },
  {
    slug: "iron-sets",
    name: "Iron Sets",
    kind: "product",
    tag: "Fitness app",
    line: "Every set logged, every record tracked.",
    summary: "A workout log for people who lift. It remembers what you did last time and suggests what to lift next.",
    meta: [["Type", "Fitness app"], ["Platform", "Android"], ["For", "People who lift"], ["Features", "Streaks, records, progress"]],
    problem: "Most people forget what they lifted last week, so they guess, and their progress stalls.",
    solution: "A logger that's quick to use between sets, with suggested weights, streaks and a progress view that shows every personal record.",
    outcomes: [
      { goal: "money", title: "A reason to come back daily", body: "Streaks and records give people a reason to open the app every day. For a business, that's what repeat customers look like." },
      { goal: "time", title: "One tap per set", body: "Logging takes a second, mid-workout, with sweaty hands." },
      { goal: "cost", title: "Progress you can see", body: "Clear charts keep people motivated without paying for a coach to track it." },
    ],
    rows: [
      { title: "Show up, keep the streak.", body: "The home screen shows your streak and how consistent you've been, so skipping feels like losing something.", points: ["Daily streak", "Consistency at a glance", "Today's workout ready to start"], screen: 0 },
      { title: "Know what to lift.", body: "Each set suggests a weight based on what you did last time.", points: ["Suggested weight per set", "One tap to log", "Rest timer between sets"], screen: 1 },
      { title: "Watch yourself get stronger.", body: "Every personal record is tracked and charted.", points: ["Progression charts", "Personal records", "History for every exercise"], screen: 2 },
    ],
    forYou: "Want customers to open your app every day? Streaks, points and progress are how you do it, and we know how to build them.",
    bg: "#15181C",
    hero: "galaxy",
    crop: { x: 279, y: 110, w: 522 },
    shots: [],
    screens: s("iron-sets", [["iron-sets-01-home.png", "Home with streak and consistency"], ["iron-sets-02-active-set.png", "Active set with suggested weight"], ["iron-sets-03-progression.png", "Progression and personal records"]]),
  },
  {
    slug: "staticwave",
    name: "staticwave",
    kind: "product",
    tag: "Streaming app",
    line: "Live radio from around the world, in your pocket.",
    summary: "Live stations from around the world in one simple player, with picks, favourites and recently played.",
    meta: [["Type", "Streaming app"], ["Platform", "Android"], ["Content", "Live radio"], ["Features", "Picks, recents, station pages"]],
    problem: "Radio apps are often slow, crowded with ads and hard to find your way around.",
    solution: "A clean player that gets to the music fast, with picks, recents and a page for every station.",
    outcomes: [
      { goal: "money", title: "People stay longer", body: "A player that's pleasant to use keeps listeners around, and attention is what media businesses sell." },
      { goal: "time", title: "Straight to the music", body: "Picks and recents put the right station one tap away." },
      { goal: "cost", title: "Light on data", body: "Built to stream well on the connections people actually have." },
    ],
    rows: [
      { title: "Something good, right away.", body: "Picks and recently played stations are waiting on the home screen.", points: ["Curated picks", "Recently played", "Search by name or country"], screen: 0 },
      { title: "A player that's easy on the eye.", body: "Big controls and clear station info while you listen.", points: ["Now playing screen", "Simple controls", "Background playback"], screen: 1 },
      { title: "Every station, properly shown.", body: "Each station has its own page with the details listeners want.", points: ["Station details", "Save favourites", "Similar stations"], screen: 2 },
    ],
    forYou: "Have audio, video or a catalogue your customers should see? We can put it in their pockets with an app that's fast and easy to use.",
    bg: "#F1E9FF",
    hero: "galaxy",
    crop: { x: 301, y: 143, w: 478 },
    shots: [],
    screens: s("staticwave", [["01-home.png", "Home with picks and recents"], ["02-player.png", "Now playing"], ["03-station-details.png", "Station details"]]),
  },
];

/** Projects that have screenshots (everything that can show a phone). */
export type AppEntry = Project & { hero: Device; crop: Crop };
export const apps = projects.filter((p): p is AppEntry => p.screens.length > 0 && !!p.crop && !!p.hero);
export const project = (slug: string) => projects.find((p) => p.slug === slug);

export const services = [
  {
    n: "01", slug: "mobile-apps", name: "Mobile apps",
    short: "Be one tap away from your customers.",
    headline: "Put your business on every customer's phone.",
    body: "Apps that let customers order, book and pay without calling you first. When you're one tap away, your regulars come back more often.",
    points: ["Designed around your brand", "Android first, iPhone when you need it", "Works on slow connections", "Notifications for offers and reminders"],
    proof: "SMM POS · Iron Sets · staticwave", phones: ["iron-sets", "staticwave"], shot: undefined,
  },
  {
    n: "02", slug: "websites", name: "Websites & web apps",
    short: "Win the customer who Googles you first.",
    headline: "Win the customer who Googles you first.",
    body: "Most people check you out online before they call. A fast, professional website turns that search into an enquiry, a booking or a sale.",
    points: ["Business and company websites", "Online booking and payments", "Web apps and client portals", "Fast on mobile data"],
    proof: "Forest Creek · website and bookings", phones: [], shot: fcSite[0],
  },
  {
    n: "03", slug: "pos", name: "POS systems",
    short: "Know where every dollar went.",
    headline: "Know where every dollar went.",
    body: "A till that keeps selling offline, takes cash and mobile money, and counts stock as you sell. Cash-up takes minutes, and missing stock shows up the same day.",
    points: ["Works offline, syncs later", "Cash, EcoCash and OneMoney", "Stock counts and low-stock flags", "Daily sales and receipts"],
    proof: "SMM POS", phones: ["smm-pos", "smm-pos"], shot: undefined,
  },
  {
    n: "04", slug: "custom", name: "Custom software",
    short: "Retire the notebook and the spreadsheet.",
    headline: "Retire the notebook and the spreadsheet.",
    body: "Fleet, bookings, stock, staff, reports. If your team does it by hand every day, we can build a system that does most of the work for them.",
    points: ["Fleet and trip management", "Bookings and scheduling", "Dashboards and reports", "Built around how you already work"],
    proof: "WD Logistics · fleet management", phones: [], shot: wdSystem[0],
  },
] as const;

export const steps = [
  { n: 1, title: "We talk", body: "A free call or meeting. Tell us what's slowing the business down, or what you want to sell more of." },
  { n: 2, title: "You get a fixed quote", body: "A clear price and timeline in writing. The price we quote is the price you pay." },
  { n: 3, title: "You approve the design", body: "You see every screen before we write any code, and change anything you don't like." },
  { n: 4, title: "We launch, then stick around", body: "We put it live, show your team how to use it, and stay a message away." },
];

export const faqs = [
  { q: "How much will it cost?", a: "It depends on what you need, so we don't guess. After one conversation you get a fixed price in writing, and it only changes if you change the brief." },
  { q: "How long will it take?", a: "Your quote comes with a timeline. A business website is quicker than a full system. If anything changes, you'll hear it from us early, not on the deadline." },
  { q: "Do I own it when it's done?", a: "Yes. The software and your data belong to your business." },
  { q: "What happens after launch?", a: "We don't disappear. If something breaks, or you want to add a feature, send us a message and we'll sort it out." },
  { q: "How do I pay?", a: "In stages: a deposit to start and the balance when it goes live. EcoCash, InnBucks, bank transfer or cash." },
  { q: "Will it work for my customers?", a: "We build for the phones and data bundles people here actually use. That means Android first, fast on slow connections, and offline where it matters." },
];

/** Why-us cards on the services page. */
export const promises = [
  { big: "1", title: "One price, agreed up front", body: "You get a fixed quote before we start. No surprise invoices halfway through." },
  { big: "100%", title: "Real work, shown", body: "Every screenshot on this site is from software we designed and built, including the systems our clients run every day." },
  { big: "MUT", title: "A team you can meet", body: "We're in Mutare. Call us, message us, or come and see us." },
];

export const values = [
  { n: "01", title: "We quote once", body: "You know the price before we start, and that's the price you pay. Nobody likes a surprise invoice." },
  { n: "02", title: "We show our work", body: "Everything on this site is something we actually built, so you can judge us on what we've done, not what we promise." },
  { n: "03", title: "We pick up the phone", body: "You talk to the people building your software. No account managers, no ticket numbers." },
];

export type Field =
  | { kind: "input"; key: string; label: string; ph: string; type?: string }
  | { kind: "area"; key: string; label: string; ph: string }
  | { kind: "cards" | "chips"; key: string; label: string; options: string[] };

/** The 4-step project request form on /start. Keys match the shared claim schema. */
export const startSteps: { title: string; hint: string; fields: Field[] }[] = [
  { title: "About you", hint: "So we know who we're talking to.", fields: [
    { kind: "input", key: "name", label: "Full name", ph: "e.g. Tendai Moyo" },
    { kind: "input", key: "phone", label: "Phone (WhatsApp)", ph: "+263 77 000 0000", type: "tel" },
    { kind: "input", key: "email", label: "Email (optional)", ph: "you@business.co.zw", type: "email" },
    { kind: "cards", key: "owner", label: "Are you the one making the decision?", options: ["Yes, I own the business", "Yes, I make the decisions", "No, I'm asking for someone else"] },
  ] },
  { title: "Your business", hint: "A little background helps us give you useful advice.", fields: [
    { kind: "input", key: "business", label: "Business name", ph: "e.g. Mutare Hardware" },
    { kind: "input", key: "what", label: "What does it do, and where?", ph: "Hardware shop in Mutare CBD, sells building materials" },
    { kind: "chips", key: "years", label: "How long has it been running?", options: ["Under 6 months", "6–12 months", "1–3 years", "3+ years"] },
    { kind: "chips", key: "staff", label: "How many people work there?", options: ["Just me", "2–5", "6–20", "20+"] },
  ] },
  { title: "The project", hint: "Rough is fine. We'll work out the details together.", fields: [
    { kind: "cards", key: "type", label: "What do you need?", options: ["Mobile app", "Website", "POS system", "Custom system", "Not sure yet"] },
    { kind: "area", key: "idea", label: "What should it do?", ph: "Who will use it, what they should be able to do, and what's not working today." },
    { kind: "cards", key: "goal", label: "What matters most?", options: ["Making more sales", "Saving time on admin", "Cutting costs and losses", "Looking more professional"] },
    { kind: "chips", key: "brand", label: "Do you have a logo and brand colours?", options: ["Yes", "No, I need help"] },
  ] },
  { title: "Budget and timing", hint: "Last step. A rough idea helps us suggest the right size of project.", fields: [
    { kind: "chips", key: "budget", label: "Roughly what budget do you have in mind?", options: ["Under $500", "$500 – $2,000", "$2,000 – $5,000", "Over $5,000", "Not sure yet"] },
    { kind: "chips", key: "start", label: "When would you like to start?", options: ["As soon as possible", "Within a month", "In 1–3 months", "Just exploring"] },
  ] },
];

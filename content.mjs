// What each tool is, in customer words. The short lines match src/modules/catalog.ts in the platform.
export const TOOLS = {
  crm: { icon: "talk", label: "Customers and leads", short: "Every call, text, email and form in one conversation per customer.",
    does: ["See who is new, who is waiting and who is done", "Missed calls, texts and emails in one thread", "An automatic first reply to new leads"],
    know: "Texting starts once the phone carriers have approved your business. Until then, replies go out by email." },
  bookingEngine: { icon: "calendar", label: "Booking and calendar", short: "A booking page that knows when you're free.",
    does: ["Your own page where customers pick a time", "A calendar that refuses double bookings", "Automatic confirmations"],
    know: "It books people and times. It doesn't track rooms, chairs or equipment, and it doesn't plan driving routes." },
  invoicingAndLedger: { icon: "money", label: "Money", short: "Invoices, online payment, expenses and profit.",
    does: ["Send an invoice your customer can pay online", "Record expenses by category", "See profit by week and month, with a year-end file for your accountant"],
    know: "Your customers' payments go straight to your own Stripe account, never through us. We keep the books, and your accountant files the taxes." },
  staffManagement: { icon: "team", label: "Team", short: "Shifts, a time clock and pay records, with an app for your people.",
    does: ["Employees clock in and see their shifts and pay", "Contractors get job offers they can accept or decline", "You approve each week's hours before anything counts"],
    know: "It works out gross pay and keeps the record. Your payroll provider or bank moves the money." },
  adControl: { icon: "ads", label: "Ads", short: "What Google and Meta ads cost you per lead, side by side.",
    does: ["Spend and cost per lead for both, week by week", "One slider to plan a weekly budget", "Ad spend written into your books every Sunday"],
    know: "Google and Meta charge your own card. You can start by typing in your numbers. Changing budgets from the board switches on once Google and Meta have approved our app." },
  apiAccess: { icon: "plug", label: "Website connection", short: "Leads from your own website land on the board by themselves.",
    does: ["A private key for your website's form", "Only the websites you list can use it", "A new lead arrives with the message already attached"],
    know: "Whoever runs your website adds the key to your form once." },
};
export const TOOL_KEYS = Object.keys(TOOLS);

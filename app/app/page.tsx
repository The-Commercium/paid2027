import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Paid 2027 for iPhone: support, privacy and terms' };
export default function AppPage() {
  return (
    <main className="terms">
      <h1>Paid 2027 for iPhone</h1>
      <h2>Support</h2>
      <p>Write to <a href="mailto:support@thecommercium.co.uk">support@thecommercium.co.uk</a>. If you bought unlimited receipts and they are not open, tap Restore purchase in the menu (three dots) on the first screen.</p>
      <h2>What the receipts are</h2>
      <p>A plan in the shape of a receipt. Every one says “A plan, not proof of purchase”. Do not use one as proof of anything: not for a refund, an expense claim or a warranty.</p>
      <h2>Privacy</h2>
      <p>The app has no account and shows no adverts. Your receipts are kept on your iPhone. We cannot see them, and deleting the app deletes them.</p>
      <p>When you paste a link, your iPhone opens that page to find the price. If it finds none, the app sends the link, and nothing about you, to our server. The server asks Context.dev to open the page. We keep the price it found in memory for up to six hours, without a record of who asked.</p>
      <p>The app adds pictures to Photos only when you tap Save, and cannot look at your photos. When you add a photo of your own to a receipt, the app gets only the one you pick, and it stays on your iPhone.</p>
      <h2>Counting</h2>
      <p>From version 1.0.1 the app tells our own server when it is opened, a receipt is printed, the purchase screen is shown and unlimited receipts are bought. The count holds the time, the event and the language of the app. It holds no name, no identifier and no address, so nobody can tell from it who you are.</p>
      <h2>Measuring our own adverts</h2>
      <p>From version 1.0.1 the app includes the Meta (Facebook) SDK. When you open the app or buy unlimited receipts, it tells Meta Platforms Ireland Limited and Meta Platforms, Inc., with the price you paid and the technical details the SDK adds: an identifier made by the SDK, the app and iOS version, the iPhone model, language, time zone and the IP address of the connection. We use this only to count how many installs and purchases came from our adverts on Facebook and Instagram. Nothing about your receipts is sent. The app does not use Apple’s advertising identifier. To stop it, open the menu (three dots) on the first screen and turn off “Count installs and purchases from our adverts”; it takes full effect the next time you open the app.</p>
      <p>Our reason in law is legitimate interests: knowing how the app is used and whether our own adverts work. Meta also processes this data in the United States, and keeps it under its own terms for business tools.</p>
      <h2>Unlimited receipts</h2>
      <p>One payment through the App Store opens unlimited receipts and the print sheets. The first receipt is free. Apple handles the payment and any refund at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. We do not see your card or your name.</p>
      <h2>Terms</h2>
      <p>Prices are read from the page you paste. They can be wrong or change. The weekly amount is a division, not financial advice. Apple’s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">standard licence agreement</a> covers the app.</p>
      <h2>Who we are</h2>
      <p>Commercium Limited, registered in England and Wales, company number 16456125. Last changed on 31 December 2026.</p>
    </main>
  );
}

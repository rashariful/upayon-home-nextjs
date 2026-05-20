
import { CheckCircle2, XCircle } from "lucide-react";

const Refund = () => (
  <div>
    <div className="container py-12 max-w-3xl">
      <h1 className="text-4xl font-extrabold mb-6">Refund & Return Policy</h1>
      <p className="text-muted-foreground mb-8">We stand behind every product. If you're not satisfied, we'll make it right.</p>

      <div className="grid md:grid-cols-2 gap-5 mb-10">
        <div className="bg-secondary/10 border border-secondary/30 rounded-2xl p-6">
          <CheckCircle2 className="h-8 w-8 text-secondary mb-3" />
          <h2 className="font-bold text-lg mb-2">Eligible for Return</h2>
          <ul className="text-sm space-y-1.5 text-muted-foreground">
            <li>• Damaged or spoiled items</li>
            <li>• Wrong items delivered</li>
            <li>• Sealed packaged goods within 24 hours</li>
            <li>• Quality issues reported on delivery</li>
          </ul>
        </div>
        <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6">
          <XCircle className="h-8 w-8 text-destructive mb-3" />
          <h2 className="font-bold text-lg mb-2">Not Eligible</h2>
          <ul className="text-sm space-y-1.5 text-muted-foreground">
            <li>• Opened or partially used items</li>
            <li>• Fresh produce after 6 hours</li>
            <li>• Custom-cut meat & fish</li>
            <li>• Sale or clearance items</li>
          </ul>
        </div>
      </div>

      <div className="space-y-6 text-foreground/90">
        <section><h2 className="text-xl font-bold mb-2">Refund Process</h2><p>Once your return is approved, we'll process the refund within 3–5 business days. bKash/Nagad refunds are instant; card refunds take 5–7 working days depending on your bank.</p></section>
        <section><h2 className="text-xl font-bold mb-2">How to Request</h2><p>Call us at <a href="tel:01337938322" className="text-primary font-semibold">013-2388-1122</a> within 24 hours of delivery, or send a message via the Contact page with your order ID and photos of the issue.</p></section>
      </div>
    </div>
  </div>
);
export default Refund;

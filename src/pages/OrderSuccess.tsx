import { Link, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, Home } from "lucide-react";

const OrderSuccess = () => {
  const [params] = useSearchParams();
  const id = params.get("id");
  return (
    <div>
      <div className="container py-20 max-w-xl text-center">
        <div className="h-24 w-24 rounded-full bg-secondary/15 grid place-items-center mx-auto mb-6 animate-scale-in">
          <CheckCircle2 className="h-12 w-12 text-secondary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Thank you for your order!</h1>
        <p className="text-muted-foreground mb-2">Your order has been placed successfully.</p>
        {id && <p className="text-lg font-bold text-primary mb-6">Order ID: #{id}</p>}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6 text-left space-y-2 text-sm">
          <p>📦 We'll process your order shortly and send updates to your phone.</p>
          <p>🚚 Estimated delivery: 1–2 business days within Dhaka.</p>
          <p>📞 Questions? Call <a href="tel:01337938322" className="text-primary font-semibold">013-2388-1122</a></p>
        </div>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button asChild size="lg"><Link to="/account?tab=orders"><Package className="h-4 w-4 mr-2" />View Orders</Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/"><Home className="h-4 w-4 mr-2" />Back Home</Link></Button>
        </div>
      </div>
    </div>
  );
};
export default OrderSuccess;

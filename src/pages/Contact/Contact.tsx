import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { toast } from "sonner";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll reply within 24 hours.");
    setForm({ name: "", email: "", message: "" });
  };
  return (
    <div>
      <section className="gradient-warm py-14 border-b border-border">
        <div className="container max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">Get in Touch</h1>
          <p className="text-lg text-muted-foreground">We'd love to hear from you. Reach out anytime.</p>
        </div>
      </section>

      <section className="container py-14 grid lg:grid-cols-2 gap-10">
        <div>
          <h2 className="text-2xl font-extrabold mb-5">Contact Information</h2>
          <div className="space-y-4">
            {[
              { Icon: MapPin, label: "Visit Us", value: "2nd Floor, House: 12, Road: 16/A,\nGulshan-1, Dhaka, Bangladesh, 1212" },
              { Icon: Phone, label: "Call Us", value: "013-2388-1122", href: "tel:01337938322" },
              { Icon: Mail, label: "Email Us", value: "hello@upayon.com.bd.com", href: "mailto:hello@upayon.com.bd.com" },
              { Icon: Clock, label: "Working Hours", value: "Sat – Thu: 9 AM – 9 PM\nFri: 2 PM – 9 PM" },
            ].map(({ Icon, label, value, href }) => (
              <div key={label} className="flex gap-4 bg-card border border-border rounded-2xl p-5">
                <div className="h-11 w-11 rounded-xl bg-accent text-primary grid place-items-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold mb-1">{label}</div>
                  {href ? <a href={href} className="text-sm text-muted-foreground hover:text-primary whitespace-pre-line">{value}</a>
                        : <div className="text-sm text-muted-foreground whitespace-pre-line">{value}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="bg-card border border-border rounded-2xl p-6 md:p-8 h-fit shadow-card">
          <h2 className="text-2xl font-extrabold mb-5">Send a Message</h2>
          <div className="space-y-4">
            <div><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>Message</Label><Textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
            <Button type="submit" size="lg" className="w-full">Send Message</Button>
          </div>
        </form>
      </section>
    </div>
  );
};
export default Contact;

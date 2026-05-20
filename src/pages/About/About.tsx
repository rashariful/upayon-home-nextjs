import { Leaf, Truck, ShieldCheck, Heart } from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "100% Authentic",
    desc: "Sourced directly from trusted Bangladeshi farms and producers.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    desc: "Same-day delivery within Dhaka and next-day across cities.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Promise",
    desc: "Hand-checked every order. Easy returns, no questions asked.",
  },
  {
    icon: Heart,
    title: "Made for Bengalis",
    desc: "Curated catalog of staples Bengali families love every day.",
  },
];

const About = () => (
  <div>
    <section className="gradient-warm py-16 border-b border-border">
      <div className="container max-w-3xl text-center">
        <span className="inline-block bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
          Our Story
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          Bringing the Haat to Your Doorstep
        </h1>
        <p className="text-lg text-muted-foreground">
          Upayon was born from a simple idea — make authentic Bangladeshi
          groceries accessible to every family, fresh from the source.
        </p>
      </div>
    </section>

    <section className="container py-16">
      <div className="grid md:grid-cols-2 gap-10 items-center mb-16">
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"
          alt="Local market"
          className="rounded-3xl shadow-card"
        />
        <div>
          <h2 className="text-3xl font-extrabold mb-4">
            Rooted in Tradition, Built for Today
          </h2>
          <p className="text-muted-foreground mb-3 leading-relaxed">
            From the rice fields of Naogaon to the spice markets of Old Dhaka —
            we partner with the same farmers, millers and traders our
            grandmothers trusted. We just bring it to your door faster.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Whether you're craving Sylheti cha pata, Cox's Bazar shutki or
            premium kachi ghani sorisha tel, we've got the real thing — never
            compromise.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {values.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-card border border-border rounded-2xl p-6 text-center hover:shadow-hover transition-smooth"
          >
            <div className="h-12 w-12 rounded-xl gradient-hero grid place-items-center mx-auto mb-4">
              <Icon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h3 className="font-bold mb-1.5">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);
export default About;

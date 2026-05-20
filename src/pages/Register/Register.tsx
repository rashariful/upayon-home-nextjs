import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { UserPlus } from "lucide-react";

const Register = () => {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const set = (k: string, v: string) => setForm({ ...form, [k]: v });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (register(form)) nav("/account");
  };

  return (
    <div>
      <div className="container py-16 max-w-md">
        <div className="bg-card rounded-2xl shadow-card border border-border p-8">
          <div className="text-center mb-6">
            <div className="h-14 w-14 rounded-2xl gradient-fresh grid place-items-center mx-auto mb-3">
              <UserPlus className="h-6 w-6 text-secondary-foreground" />
            </div>
            <h1 className="text-2xl font-extrabold">Create Account</h1>
            <p className="text-sm text-muted-foreground">Join Upayon</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" required value={form.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="017XXXXXXXX" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={4} value={form.password} onChange={(e) => set("password", e.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg">Create Account</Button>
          </form>
          <p className="text-sm text-center text-muted-foreground mt-5">
            Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Register;

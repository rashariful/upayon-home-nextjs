"use client";

import React, { useState, useEffect } from "react";
// Next.js Navigation Controllers
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { LogIn, Loader2 } from "lucide-react";

const Login = () => {
  const { user, login } = useAuth();
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isClient, setIsClient] = useState(false);

  // Hydration safety and Auth token matching logic check
  useEffect(() => {
    setIsClient(true);
    if (user) {
      router.push("/account");
    }
  }, [user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    
    try {
      // AuthContext authentication trigger pipeline call
      const isSuccess = await login(email, password);
      console.log(isSuccess)
      
      // if (isSuccess) {
      //   router.push("/account");
      // } else {
      //   setErrorMsg("Invalid email or password. Please try again.");
      // }
    } catch (err) {
      console.error("Login client process failed:", err);
      setErrorMsg("Something went wrong! Please check your network connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Safe blocker to avoid flashes before screen assembly
  if (!isClient) return null;

  return (
    <div>
      <div className="container mx-auto py-16 max-w-md px-4">
        <div className="bg-card rounded-2xl shadow-card border border-border p-8">
          
          {/* Header Description Title */}
          <div className="text-center mb-6">
            <div className="h-14 w-14 rounded-2xl gradient-hero grid place-items-center mx-auto mb-3">
              <LogIn className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome Back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
          </div>

          {/* Runtime Form Error Feedback layer */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-xs font-medium text-center animate-shake">
              {errorMsg}
            </div>
          )}
          
          {/* Main Context Form pipeline */}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                required 
                disabled={isSubmitting}
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="you@example.com" 
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                disabled={isSubmitting}
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••" 
                className="mt-1"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full cursor-pointer mt-2" 
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Authenticating...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* Account Shift Redirect Footer Anchor */}
          <p className="text-sm text-center text-muted-foreground mt-5">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary font-semibold hover:underline transition-all">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
import { useState } from "react";
import { Redirect } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = loginSchema.extend({
  isAdmin: z.boolean().default(false),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const { user, loginMutation, registerMutation } = useAuth();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      isAdmin: false,
    },
  });

  const handleLogin = async (values: LoginFormValues) => {
    await loginMutation.mutateAsync(values);
  };

  const handleRegister = async (values: RegisterFormValues) => {
    await registerMutation.mutateAsync(values);
  };

  // Redirect based on user role
  if (user) {
    // If admin, go to admin dashboard
    if (user.isAdmin) {
      return <Redirect to="/admin" />;
    }
    // Otherwise go to home
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff6f3]">
      <div className="grid grid-cols-1 md:grid-cols-2 w-full max-w-5xl gap-6 p-4 md:p-6">
        {/* Left side - Form */}
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-primary">
              Welcome to Andy's Grillhouse
            </CardTitle>
            <CardDescription>
              Login or create an account to make a reservation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as "login" | "register")}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit(handleLogin)}
                    className="space-y-4"
                  >
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Enter your password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full bg-[#7d0910] hover:bg-[#7d0910]/90"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Logging in...
                        </>
                      ) : (
                        "Login"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="register" className="mt-4">
                <Form {...registerForm}>
                  <form
                    onSubmit={registerForm.handleSubmit(handleRegister)}
                    className="space-y-4"
                  >
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="Choose a username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Choose a password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="isAdmin"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Admin Access</FormLabel>
                            <p className="text-sm text-muted-foreground">
                              Check this box if you need admin access.
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full bg-[#7d0910] hover:bg-[#7d0910]/90"
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...
                        </>
                      ) : (
                        "Create Account"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-center text-sm text-muted-foreground">
            {activeTab === "login"
              ? "Don't have an account? Click Register above."
              : "Already have an account? Click Login above."}
          </CardFooter>
        </Card>

        {/* Right side - Hero section */}
        <div className="hidden md:flex flex-col justify-center p-8 bg-[#7d0910] text-white rounded-lg shadow-md">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Andy's Grillhouse
            </h2>
            <p className="text-white/90 max-w-md text-lg">
              Experience the finest steaks and grilled specialties in town. Reserve your 
              table today and enjoy a perfect dining experience with friends and family.
            </p>
            <div className="flex flex-col space-y-4 mt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-[#bc8379] rounded-full mr-3"></div>
                <p className="text-white/90">Exceptional steak and grill selection</p>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-[#bc8379] rounded-full mr-3"></div>
                <p className="text-white/90">Comfortable, elegant dining atmosphere</p>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-[#bc8379] rounded-full mr-3"></div>
                <p className="text-white/90">Easy online reservation system</p>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-[#bc8379] rounded-full mr-3"></div>
                <p className="text-white/90">Professional, attentive service</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import Link from 'next/link';
import { Activity, Dumbbell, Utensils, TrendingUp, Target, Shield, BarChart2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: Dumbbell,
    title: 'Workout Logger',
    description: 'Log exercises, sets, reps, and duration. Track every session with a clean, intuitive interface.',
  },
  {
    icon: Utensils,
    title: 'Nutrition Tracker',
    description: 'Search millions of foods and log your daily macros effortlessly.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Charts',
    description: 'Visualize your calorie intake, workout frequency, and weight trends over time with beautiful charts.',
  },
  {
    icon: Target,
    title: 'Goal Setting',
    description: 'Set weekly workout targets and daily nutrition goals. Track your progress in real time.',
  },
  {
    icon: Zap,
    title: 'Streaks & Badges',
    description: 'Stay motivated with consistency streaks and achievement badges for hitting your milestones.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your data is yours. Protected by Firebase Auth with end-to-end secure storage.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-400 px-4 py-24 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Activity className="h-9 w-9 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            VitalTrack
          </h1>
          <p className="mt-4 text-xl text-emerald-100 sm:text-2xl">
            Your all-in-one health &amp; fitness companion
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-base text-emerald-50 sm:text-lg">
            Stop juggling five different apps. Track workouts, log meals, monitor progress, and crush your goals — all in one place.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold px-8">
              <Link href="/signup">Get Started Free</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white px-8">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>

        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-teal-400 opacity-20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-emerald-700 opacity-20 blur-3xl" />
      </section>



      {/* Features */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-zinc-900 sm:text-4xl">Everything you need</h2>
            <p className="mt-4 text-lg text-zinc-500">Built for people serious about their health.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                  <Icon className="h-5 w-5 text-emerald-600" />
                </div>
                <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="bg-zinc-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold text-zinc-900">Built with modern tech</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Firestore', 'Recharts', 'USDA FoodData API', 'Vercel'].map((tech) => (
              <span key={tech} className="rounded-full bg-white border border-zinc-200 px-4 py-1.5 text-sm font-medium text-zinc-700 shadow-sm">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <BarChart2 className="mx-auto mb-4 h-12 w-12 text-emerald-500" />
          <h2 className="text-3xl font-bold text-zinc-900">Ready to start tracking?</h2>
          <p className="mt-4 text-lg text-zinc-500">Join and take control of your health journey today.</p>
          <Button asChild size="lg" className="mt-8 px-10">
            <Link href="/signup">Create your free account</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-400">
        <p>VitalTrack &mdash; Web Development 2 | CPRG306 | SAIT</p>
      </footer>
    </div>
  );
}

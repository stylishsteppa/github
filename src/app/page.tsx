'use client';

import Link from 'next/link';
import { ArrowRight, BarChart3, Calendar, Sparkles, CheckCircle, Zap, Users, FileText } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">ContentFlow AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 text-sm">Features</a>
            <a href="#pricing" className="text-gray-600 hover:text-gray-900 text-sm">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">Sign in</Link>
            <Link
              href="/signup"
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-8">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span>AI-Powered Social Media Management</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
            Manage Content.
            <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Impress Clients.
            </span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            ContentFlow AI helps social media agencies manage client content, generate AI-powered captions,
            and deliver stunning monthly performance reports — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-white text-blue-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors"
            >
              Start for free <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              See how it works
            </a>
          </div>
          <p className="text-blue-300 text-sm mt-6">No credit card required · Free 14-day trial</p>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-12 bg-gray-50 border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-center text-gray-500 text-sm mb-8">Trusted by social media agencies worldwide</p>
          <div className="flex flex-wrap justify-center gap-8 text-gray-400 font-semibold text-lg">
            {['Spark Agency', 'Growth Media Co', 'Viral Studio', 'Social Orbit', 'ClickBoom'].map((name) => (
              <span key={name} className="opacity-50">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything you need to run a social media agency</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              From content creation to client reporting, ContentFlow AI handles it all.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Sparkles className="w-6 h-6" />,
                color: 'bg-purple-100 text-purple-600',
                title: 'AI Caption Generator',
                desc: 'Generate 3 caption variations, hooks, CTAs, and hashtags using GPT-4o — in seconds.',
              },
              {
                icon: <Calendar className="w-6 h-6" />,
                color: 'bg-blue-100 text-blue-600',
                title: 'Content Calendar',
                desc: 'Visual monthly calendar showing all scheduled posts across clients and platforms.',
              },
              {
                icon: <BarChart3 className="w-6 h-6" />,
                color: 'bg-green-100 text-green-600',
                title: 'AI Performance Reports',
                desc: 'Generate detailed monthly reports with AI insights and export as professional PDFs.',
              },
              {
                icon: <Users className="w-6 h-6" />,
                color: 'bg-orange-100 text-orange-600',
                title: 'Client Management',
                desc: 'Store client profiles, brand voice, goals, and social handles in one place.',
              },
              {
                icon: <FileText className="w-6 h-6" />,
                color: 'bg-pink-100 text-pink-600',
                title: 'Client Portal',
                desc: 'Share a branded portal link with clients to view their monthly report — no login needed.',
              },
              {
                icon: <Zap className="w-6 h-6" />,
                color: 'bg-yellow-100 text-yellow-600',
                title: 'Content Workflow',
                desc: 'Track content from Draft to Posted with status updates, scheduled dates, and file uploads.',
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-xl text-gray-500">Get your agency up and running in minutes</p>
          </div>
          <div className="space-y-8">
            {[
              { step: '01', title: 'Add your clients', desc: 'Create client profiles with their business info, brand voice, and social handles.' },
              { step: '02', title: 'Upload & generate content', desc: 'Upload photos/videos and use AI to generate captions, hooks, and hashtags instantly.' },
              { step: '03', title: 'Schedule and track', desc: 'Set scheduled dates and track content status from Draft through to Posted.' },
              { step: '04', title: 'Generate AI reports', desc: 'Enter monthly metrics and let AI generate a full performance report. Export to PDF.' },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-xl text-gray-500">Start free, scale as you grow</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Starter',
                price: '$49',
                period: '/month',
                desc: 'Perfect for solo social media managers',
                features: ['Up to 5 clients', 'AI caption generation', 'Content calendar', 'Monthly reports', 'PDF export', 'Client portal'],
                cta: 'Get started',
                highlighted: false,
              },
              {
                name: 'Pro',
                price: '$99',
                period: '/month',
                desc: 'Ideal for growing agencies',
                features: ['Up to 20 clients', 'Everything in Starter', 'Priority AI generation', 'White-label reports', 'Team collaboration', 'Priority support'],
                cta: 'Get started',
                highlighted: true,
              },
              {
                name: 'Agency',
                price: '$199',
                period: '/month',
                desc: 'For large agencies & enterprises',
                features: ['Unlimited clients', 'Everything in Pro', 'Custom branding', 'API access', 'Dedicated support', 'SLA guarantee'],
                cta: 'Contact sales',
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 border ${
                  plan.highlighted
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xl shadow-blue-200 scale-105'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <h3 className={`text-xl font-bold mb-2 ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>{plan.price}</span>
                  <span className={plan.highlighted ? 'text-blue-200' : 'text-gray-500'}>{plan.period}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-blue-200' : 'text-gray-500'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-blue-200' : 'text-green-500'}`} />
                      <span className={plan.highlighted ? 'text-blue-100' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`block text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to streamline your agency?</h2>
          <p className="text-xl text-blue-200 mb-10">
            Join hundreds of social media agencies using ContentFlow AI to save time and wow their clients.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-white text-blue-900 px-10 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-colors"
          >
            Start your free trial <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-blue-300 text-sm mt-4">No credit card required · Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-purple-600 rounded-md flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-gray-900">ContentFlow AI</span>
          </div>
          <p className="text-gray-400 text-sm">© {new Date().getFullYear()} ContentFlow AI. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/login" className="text-gray-400 hover:text-gray-600 text-sm">Sign in</Link>
            <Link href="/signup" className="text-gray-400 hover:text-gray-600 text-sm">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { 
  ChatCircleDots, 
  X, 
  PaperPlaneRight,
  Check,
  ArrowRight,
  MapPin,
  Coins,
  ChartLineUp,
  Heart
} from '@phosphor-icons/react';

// Swiss Design Constants
const GRID_COLUMNS = 12;
const GUTTER = 24;

// COMPONENT: Navbar
const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 border-b ${
      isScrolled 
        ? 'bg-white/95 border-purple-200 backdrop-blur-sm' 
        : 'bg-white border-transparent'
    }`}>
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-12 gap-6 h-16 items-center">
          <div className="col-span-2">
            <span className="font-bold text-xl tracking-tight text-purple-900 uppercase">
              Direins
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-purple-600 font-medium">
              Intelligence
            </span>
          </div>
          
          <div className="col-span-1 flex items-center h-full border-l border-purple-100">
            <span className="text-[10px] text-purple-400 rotate-0">CH</span>
          </div>
          
          <div className="col-span-6 flex items-center space-x-8">
            {['Platform', 'Intelligence', 'Data', 'Research'].map((item) => (
              <a 
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-[11px] uppercase tracking-[0.15em] text-purple-800 hover:text-purple-600 transition-colors font-medium"
              >
                {item}
              </a>
            ))}
          </div>
          
          <div className="col-span-3 flex justify-end">
            <a 
              href="#contact" 
              className="group flex items-center space-x-2 bg-purple-900 text-white px-6 py-2 text-[11px] uppercase tracking-[0.15em] font-bold hover:bg-purple-800 transition-colors"
            >
              <span>Request Access</span>
              <ArrowRight className="inline-block transition-transform group-hover:translate-x-1" size={12} />
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

// COMPONENT: Hero Section
const HeroSection = () => {
  return (
    <section className="pt-32 pb-0 bg-white min-h-screen border-b border-purple-100">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-7 pr-12">
            <div className="flex items-baseline space-x-4 mb-8">
              <span className="text-[72px] font-bold leading-none text-purple-100 select-none">
                01
              </span>
              <span className="text-[11px] uppercase tracking-[0.2em] text-purple-600 font-bold">
                Digital Retail Intelligence System
              </span>
            </div>
            
            <h1 className="text-[64px] font-bold leading-[0.9] tracking-tight text-purple-900 mb-8 uppercase">
              Objective<br/>
              Intelligence<br/>
              <span className="text-purple-400">For Retail</span>
            </h1>
            
            <div className="border-t border-purple-200 pt-6 mt-12">
              <p className="text-[13px] leading-relaxed text-purple-800 max-w-md font-medium">
                DIREINS integrates government data streams (DOSM, GSTF, MetMalaysia) 
                with proprietary algorithms to provide location intelligence, 
                financial forecasting, and operational analytics for Malaysian SMEs.
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-0 mt-12 border-t border-b border-purple-200">
              {[
                { label: 'Data Points', value: '2.4M+' },
                { label: 'Accuracy', value: '98.7%' },
                { label: 'Locations', value: '1,247' },
              ].map((stat, i) => (
                <div key={i} className={`py-6 ${i !== 2 ? 'border-r border-purple-100' : ''}`}>
                  <span className="block text-[28px] font-bold text-purple-900">{stat.value}</span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-purple-600 font-bold">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="col-span-5 relative">
            <div className="absolute inset-0 border-l border-purple-100">
              <div className="absolute top-0 left-0 p-6 border-b border-purple-100 w-full">
                <span className="text-[10px] uppercase tracking-[0.2em] text-purple-400 font-bold">
                  Modules // 04
                </span>
              </div>
              
              <div className="mt-20 space-y-0">
                {[
                  { id: '01', name: 'Location Scout', desc: 'GIS & Demographics' },
                  { id: '02', name: 'Budget Optimizer', desc: 'Monte Carlo Simulation' },
                  { id: '03', name: 'Operations Scale', desc: 'Live Analytics' },
                  { id: '04', name: 'Connect API', desc: 'Integration Layer' },
                ].map((module, i) => (
                  <div 
                    key={i}
                    className="group border-b border-purple-100 py-6 px-6 hover:bg-purple-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start space-x-4">
                      <span className="text-[10px] text-purple-400 font-bold">{module.id}</span>
                      <div>
                        <h3 className="text-[14px] font-bold text-purple-900 uppercase tracking-wide">
                          {module.name}
                        </h3>
                        <p className="text-[11px] text-purple-600 mt-1">{module.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="absolute bottom-0 left-0 p-6 border-t border-purple-100 w-full">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-purple-400">
                    v2.4.1 // Build 8923
                  </span>
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-purple-900 rounded-full"></div>
                    <div className="w-2 h-2 bg-purple-300 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-20 bg-purple-900 text-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid grid-cols-12 gap-6 py-4">
            <div className="col-span-3 border-r border-purple-700">
              <span className="text-[9px] uppercase tracking-[0.2em] text-purple-300">Data Sources</span>
            </div>
            <div className="col-span-9 flex space-x-8">
              {['DOSM Malaysia', 'GSTF Transit', 'MetMalaysia', 'OpenStreetMap', 'JPN'].map((source) => (
                <span key={source} className="text-[10px] uppercase tracking-[0.15em] text-purple-100 font-medium">
                  {source}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// COMPONENT: Platform Section
const PlatformSection = () => {
  return (
    <section id="platform" className="py-24 bg-purple-50">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 mb-16 border-b border-purple-200 pb-8">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-2">
                <span className="text-[72px] font-bold leading-none text-purple-200">02</span>
              </div>
              <div className="col-span-10">
                <h2 className="text-[36px] font-bold text-purple-900 uppercase tracking-tight leading-tight">
                  The Intelligence<br/>Platform
                </h2>
                <p className="mt-4 text-[13px] text-purple-700 max-w-2xl leading-relaxed">
                  Four integrated modules. One unified data layer. Objective analysis 
                  derived from authoritative Malaysian government datasets.
                </p>
              </div>
            </div>
          </div>
          
          <div className="col-span-7 space-y-0">
            {[
              {
                num: '01',
                title: 'Location Scout',
                specs: ['GIS Analysis', 'DOSM Demographics', 'GSTF Ridership', 'Weather Correlation'],
                desc: 'Attractiveness scoring based on foot traffic patterns, demographic alignment, and competitive density.'
              },
              {
                num: '02', 
                title: 'Budget Optimizer',
                specs: ['Monte Carlo', 'CAPEX Planning', 'Permit Tracking', 'ROI Forecasting'],
                desc: 'Probabilistic financial modeling with constraint-based optimization algorithms.'
              }
            ].map((module, i) => (
              <div key={i} className="group border-b border-purple-200 py-8 hover:bg-white transition-colors px-6 -mx-6">
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-1">
                    <span className="text-[11px] font-bold text-purple-400">{module.num}</span>
                  </div>
                  <div className="col-span-11">
                    <h3 className="text-[18px] font-bold text-purple-900 uppercase tracking-wide mb-2">
                      {module.title}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {module.specs.map((spec) => (
                        <span key={spec} className="text-[9px] uppercase tracking-[0.1em] text-purple-600 bg-purple-100 px-2 py-1">
                          {spec}
                        </span>
                      ))}
                    </div>
                    <p className="text-[12px] text-purple-700 leading-relaxed max-w-lg">
                      {module.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="col-span-5 pl-12 border-l border-purple-200">
            <div className="sticky top-24">
              <h4 className="text-[11px] uppercase tracking-[0.2em] text-purple-600 font-bold mb-6">
                Technical Specifications
              </h4>
              
              <div className="space-y-6">
                {[
                  { label: 'API Latency', value: '< 450ms', unit: 'p50' },
                  { label: 'Data Refresh', value: 'Real-time', unit: 'Streaming' },
                  { label: 'Model Accuracy', value: '98.7%', unit: 'Validation' },
                  { label: 'Uptime SLA', value: '99.9%', unit: 'Availability' },
                ].map((spec, i) => (
                  <div key={i} className="border-b border-purple-200 pb-4">
                    <span className="block text-[10px] uppercase tracking-[0.15em] text-purple-500 mb-1">
                      {spec.label}
                    </span>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-[24px] font-bold text-purple-900">{spec.value}</span>
                      <span className="text-[10px] uppercase text-purple-400">{spec.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-12 bg-purple-900 p-6 text-white">
                <span className="text-[10px] uppercase tracking-[0.2em] text-purple-300 block mb-2">
                  Private Beta
                </span>
                <p className="text-[12px] leading-relaxed mb-4">
                  Currently accepting applications from Malaysian retail operators and franchise developers.
                </p>
                <button className="w-full border border-white/30 py-3 text-[10px] uppercase tracking-[0.15em] font-bold hover:bg-white hover:text-purple-900 transition-colors">
                  Request Documentation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// COMPONENT: Data Section
const DataSection = () => {
  return (
    <section className="py-24 bg-purple-900 text-white">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 mb-16 border-b border-purple-700 pb-8">
            <span className="text-[72px] font-bold leading-none text-purple-800 block mb-4">03</span>
            <h2 className="text-[36px] font-bold uppercase tracking-tight">
              Data & Methodology
            </h2>
          </div>
          
          {[
            { 
              source: 'Department of Statistics Malaysia', 
              type: 'Demographics',
              fields: ['Population Density', 'Income Distribution', 'Age Cohorts', 'Education Levels'],
              update: 'Quarterly'
            },
            { 
              source: 'GSTF / Rapid KL', 
              type: 'Transit Data',
              fields: ['Ridership Patterns', 'Station Flows', 'Peak Analysis', 'Route Optimization'],
              update: 'Real-time'
            },
            { 
              source: 'MetMalaysia', 
              type: 'Weather',
              fields: ['Precipitation', 'Temperature', 'Seasonal Patterns', 'Extreme Events'],
              update: 'Hourly'
            },
            { 
              source: 'Local Authority APIs', 
              type: 'Regulatory',
              fields: ['Zoning Maps', 'Permit Requirements', 'Licensing Fees', 'Compliance Rules'],
              update: 'As Published'
            }
          ].map((item, i) => (
            <div key={i} className="col-span-3 border-r border-purple-700 last:border-r-0">
              <div className="p-6 h-full">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-2 h-2 bg-purple-300 rounded-full"></div>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-purple-300">
                    {item.update}
                  </span>
                </div>
                <h3 className="text-[11px] uppercase tracking-[0.1em] text-purple-200 font-bold mb-2">
                  {item.source}
                </h3>
                <span className="text-[10px] text-purple-400 block mb-4">{item.type}</span>
                
                <ul className="space-y-2">
                  {item.fields.map((field) => (
                    <li key={field} className="text-[10px] text-purple-300 font-mono">
                      → {field}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// COMPONENT: Footer
const Footer = () => {
  return (
    <footer className="bg-white border-t border-purple-100">
      <div className="max-w-[1400px] mx-auto px-6 py-12">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-4">
            <span className="font-bold text-lg text-purple-900 uppercase tracking-tight block">
              Direins
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-purple-600">
              Digital Retail Intelligence System
            </span>
            <p className="text-[11px] text-purple-700 mt-4 max-w-xs leading-relaxed">
              Objective intelligence for retail location planning and operations. 
              Powered by authoritative Malaysian government data.
            </p>
          </div>
          
          <div className="col-span-2">
            <span className="text-[9px] uppercase tracking-[0.2em] text-purple-400 font-bold block mb-4">
              Platform
            </span>
            <ul className="space-y-2">
              {['Scout', 'Budget', 'Scale', 'Connect'].map(item => (
                <li key={item}>
                  <a href="#" className="text-[11px] text-purple-800 hover:text-purple-600 uppercase tracking-wide">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="col-span-2">
            <span className="text-[9px] uppercase tracking-[0.2em] text-purple-400 font-bold block mb-4">
              Developers
            </span>
            <ul className="space-y-2">
              {['Documentation', 'API Reference', 'Integration Guides', 'Status'].map(item => (
                <li key={item}>
                  <a href="#" className="text-[11px] text-purple-800 hover:text-purple-600">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="col-span-4 border-l border-purple-100 pl-6">
            <span className="text-[9px] uppercase tracking-[0.2em] text-purple-400 font-bold block mb-4">
              Contact
            </span>
            <p className="text-[11px] text-purple-800 mb-4">
              Kuala Lumpur, Malaysia<br/>
              enterprise@direins.com
            </p>
            <div className="flex space-x-4">
              <span className="text-[10px] text-purple-600">© 2026 Direins Technologies Sdn Bhd</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

// MAIN PAGE COMPONENT
export default function Home() {
  return (
    <>
      <Head>
        <title>Direins | Digital Retail Intelligence System</title>
        <meta name="description" content="Objective intelligence for Malaysian retail. Powered by DOSM, GSTF, and MetMalaysia data." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </Head>
      
      <main className="font-sans antialiased bg-white text-purple-900">
        <Navbar />
        <HeroSection />
        <PlatformSection />
        <DataSection />
        <Footer />
      </main>
    </>
  );
}
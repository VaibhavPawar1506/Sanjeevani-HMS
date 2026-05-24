import { useNavigate } from 'react-router-dom'
import { 
  Menu, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Users, 
  Stethoscope, 
  Clock, 
  ShieldCheck, 
  Smartphone,
  Facebook,
  Twitter,
  Instagram,
  Mail,
  Phone,
  MapPin
} from 'lucide-react'
import { useState } from 'react'

export const LandingPage = () => {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Services', href: '#services' },
    { name: 'About', href: '#about' },
    { name: 'Features', href: '#features' },
    { name: 'Contact', href: '#contact' },
  ]

  const services = [
    {
      title: 'Expert Doctors',
      desc: 'Access to world-class medical professionals across all specialties.',
      icon: Stethoscope,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      title: '24/7 Support',
      desc: 'Emergency care and support available round the clock for your peace of mind.',
      icon: Clock,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'Secure Records',
      desc: 'Your medical data is encrypted and stored securely using latest technologies.',
      icon: ShieldCheck,
      color: 'bg-green-100 text-green-600'
    },
  ]

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-purple-700 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                HM
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-700 to-indigo-600">
                Sanjeevani
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-gray-600 hover:text-purple-700 font-medium transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <button 
                onClick={() => navigate('/login')}
                className="bg-purple-700 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-purple-800 transition-all shadow-lg shadow-purple-200"
              >
                Sign In
              </button>
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600">
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-4 shadow-xl">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="block text-gray-600 font-medium hover:text-purple-700"
              >
                {link.name}
              </a>
            ))}
            <button 
              onClick={() => navigate('/login')}
              className="w-full bg-purple-700 text-white py-3 rounded-xl font-semibold"
            >
              Sign In
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-128 h-128 bg-purple-50 rounded-full blur-3xl -z-10 opacity-60"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-96 h-96 bg-blue-50 rounded-full blur-3xl -z-10 opacity-60"></div>
        
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-700 font-medium text-sm mb-6 animate-fadeIn">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                </span>
                The Future of Healthcare is Here
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-tight mb-6">
                Modern Care, <br />
                <span className="text-purple-700 italic">Simplified</span> for You.
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Experience a seamless healthcare journey with our advanced management system. 
                Connecting patients, doctors, and hospitals on a single, secure platform.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button 
                   onClick={() => navigate('/login')}
                  className="w-full sm:w-auto px-8 py-4 bg-purple-700 text-white rounded-2xl font-bold text-lg hover:bg-purple-800 transition-all shadow-xl shadow-purple-200 flex items-center justify-center gap-2"
                >
                  Get Started <ArrowRight size={20} />
                </button>
                <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border-2 border-gray-100 rounded-2xl font-bold text-lg hover:border-purple-200 transition-all flex items-center justify-center gap-2">
                  Learn More
                </button>
              </div>
              <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 opacity-60 grayscale">
                <Building2 size={32} />
                <Users size={32} />
                <Stethoscope size={32} />
                <Smartphone size={32} />
              </div>
            </div>
            <div className="flex-1 relative animate-slideIn">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl rotate-3">
                <div className="aspect-[4/5] bg-gradient-to-br from-purple-200 to-indigo-100 flex items-center justify-center p-8">
                   <img 
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=2070" 
                    alt="Medical Tech" 
                    className="rounded-2xl shadow-lg object-cover h-full w-full"
                  />
                </div>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-purple-200 rounded-full -z-10"></div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-indigo-50 rounded-3xl -z-10 rotate-12"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4">Our Premium Services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              We provide a comprehensive suite of healthcare management tools designed for modern medical facilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${service.color}`}>
                  <service.icon size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Split Section */}
      <section id="about" className="py-24 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="flex-1 order-2 lg:order-1">
              <div className="relative">
                <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                   <img 
                    src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=2070" 
                    alt="Clinic" 
                    className="object-cover h-full w-full"
                  />
                </div>
                <div className="absolute -bottom-8 -right-8 bg-purple-700 p-8 rounded-3xl text-white shadow-2xl animate-bounce-slow">
                  <p className="text-4xl font-bold mb-1">10k+</p>
                  <p className="text-sm font-medium opacity-80 uppercase tracking-widest">Active Patients</p>
                </div>
              </div>
            </div>
            <div className="flex-1 order-1 lg:order-2">
              <h2 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-8 leading-tight">
                Designed for the <br />
                Next Generation of <br />
                <span className="text-purple-700 italic">Medical Care.</span>
              </h2>
              <div className="space-y-6">
                {[
                  'Unified Hospital Administration Dashboard',
                  'Intelligent Doctor-Patient Matching',
                  'Seamless Appointment Scheduling & Reminders',
                  'Real-time Health Monitoring & Reports'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center">
                      <CheckCircle2 size={20} />
                    </div>
                    <span className="text-lg font-medium text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
              <button className="mt-12 px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-colors flex items-center gap-2">
                Download Brochure <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Features */}
      <section id="features" className="py-24 bg-purple-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-purple-800 skew-x-12 translate-x-1/2"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 mb-20">
            <div className="max-w-xl">
              <h2 className="text-4xl lg:text-6xl font-bold mb-6">Innovative Features for Everyone.</h2>
              <p className="text-purple-200 text-lg">
                We&apos;ve built tools tailored for patients, doctors, and staff to ensure the best experience for everyone involved.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-6 py-3 bg-purple-800 rounded-2xl border border-purple-700">
                <p className="text-3xl font-bold">99.9%</p>
                <p className="text-xs uppercase opacity-60">Uptime</p>
              </div>
              <div className="px-6 py-3 bg-white text-purple-900 rounded-2xl">
                <p className="text-3xl font-bold">2.5s</p>
                <p className="text-xs uppercase opacity-60">Response</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Appointments', desc: 'Book in seconds with real-time availability.' },
              { title: 'Digital Rx', desc: 'Access prescriptions anywhere, anytime.' },
              { title: 'Smart Billing', desc: 'Automated billing and insurance claims.' },
              { title: 'Patient Hub', desc: 'Centralized medical history for patients.' }
            ].map((f, i) => (
              <div key={i} className="p-8 bg-purple-800/50 backdrop-blur border border-purple-700 rounded-3xl">
                <div className="w-12 h-12 bg-white/10 rounded-xl mb-6 flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="text-xl font-bold mb-3">{f.title}</h4>
                <p className="text-purple-300 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-gray-900 to-purple-950 rounded-[3rem] overflow-hidden shadow-3xl flex flex-col lg:flex-row">
            <div className="flex-1 p-12 lg:p-20">
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8">Get in Touch</h2>
              <p className="text-purple-200 mb-12 text-lg">
                Have questions about our system? Our team is here to help you get started.
              </p>
              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300 uppercase tracking-widest font-bold">Email Us</p>
                    <p className="text-xl text-white font-medium">contact@sanjeevani.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300 uppercase tracking-widest font-bold">Call Us</p>
                    <p className="text-xl text-white font-medium">+91 98765 43210</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-purple-300 uppercase tracking-widest font-bold">Visit Us</p>
                    <p className="text-xl text-white font-medium">Cyber Hub, Pune, Maharashtra</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-white/5 backdrop-blur-xl p-12 lg:p-20 border-l border-white/10">
              <form className="space-y-6">
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Your Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Email Address</label>
                  <input 
                    type="email" 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-white text-sm font-medium mb-2">Message</label>
                  <textarea 
                    rows="4"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                <button className="w-full bg-white text-purple-900 font-bold py-5 rounded-2xl hover:bg-purple-50 transition-all shadow-xl">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between gap-12 mb-16">
            <div className="max-w-sm">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-purple-700 rounded-lg flex items-center justify-center text-white font-bold">
                  HM
                </div>
                <span className="text-xl font-bold">Sanjeevani</span>
              </div>
              <p className="text-gray-500 leading-relaxed">
                Transforming the healthcare landscape with intelligent technology and human-centric design.
              </p>
              <div className="flex items-center gap-4 mt-8">
                <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-purple-50 hover:text-purple-700 transition-all">
                  <Facebook size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-purple-50 hover:text-purple-700 transition-all">
                  <Twitter size={18} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-purple-50 hover:text-purple-700 transition-all">
                  <Instagram size={18} />
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 lg:gap-24">
              <div>
                <h5 className="font-bold mb-6 uppercase text-xs tracking-widest text-gray-400">Platform</h5>
                <ul className="space-y-4 text-gray-600 font-medium">
                  <li><a href="#" className="hover:text-purple-700">Overview</a></li>
                  <li><a href="#" className="hover:text-purple-700">Features</a></li>
                  <li><a href="#" className="hover:text-purple-700">Solutions</a></li>
                </ul>
              </div>
              <div>
                <h5 className="font-bold mb-6 uppercase text-xs tracking-widest text-gray-400">Company</h5>
                <ul className="space-y-4 text-gray-600 font-medium">
                  <li><a href="#" className="hover:text-purple-700">About Us</a></li>
                  <li><a href="#" className="hover:text-purple-700">Careers</a></li>
                  <li><a href="#" className="hover:text-purple-700">Contact</a></li>
                </ul>
              </div>
              <div>
                <h5 className="font-bold mb-6 uppercase text-xs tracking-widest text-gray-400">Legal</h5>
                <ul className="space-y-4 text-gray-600 font-medium">
                  <li><a href="#" className="hover:text-purple-700">Privacy</a></li>
                  <li><a href="#" className="hover:text-purple-700">Terms</a></li>
                  <li><a href="#" className="hover:text-purple-700">Cookie Policy</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="pt-12 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-gray-400 text-sm">
              © 2026 Sanjeevani Systems. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <p>Designed with ❤️ in Pune</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

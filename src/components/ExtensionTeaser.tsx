import React from "react";
import postImg from "../assets/extension-post.png";
import { motion } from "framer-motion";
import {
  Chrome,
  Shield,
  CheckCircle,
  MoreHorizontal,
  Globe,
} from "lucide-react";

const ExtensionTeaser = () => {
  return (
    <section className="py-24 bg-slate-900 relative overflow-hidden border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-mono text-slate-300 mb-6">
              <Globe className="w-3 h-3" />
              <span>BROWSER INTEGRATION</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              Verify Content <br />
              <span className="text-gradient">Where You Browse</span>
            </h2>

            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              The TrustLens browser extension brings forensic analysis directly
              to your social feed. Instantly scan images on X, LinkedIn, and
              news sites without leaving the page.
            </p>

            <ul className="space-y-4 mb-10">
              {[
                "Right-click context menu integration",
                "Automatic social feed scanning",
                "Instant trust badges on verified images",
                "Deepfake alerts for news platforms",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 text-slate-300 font-medium"
                >
                  <div className="w-6 h-6 rounded-full bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-3.5 h-3.5 text-brand-400" />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg w-fit">
                <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                <span className="text-slate-300 font-mono text-sm">
                  Enterprise Beta — Coming Q4 2026
                </span>
              </div>
              <p className="text-slate-500 text-sm max-w-md">
                Currently available for select enterprise partners. Contact
                sales for early access to the browser integration API.
              </p>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            {/* Browser Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative w-full max-w-md"
            >
              {/* Fake Context Menu */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 20, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -right-4 top-1/3 z-20 bg-slate-800/95 backdrop-blur-xl border border-slate-600 rounded-lg shadow-2xl p-1.5 w-56 overflow-hidden"
              >
                <div className="px-3 py-2 hover:bg-slate-700 rounded text-sm text-slate-300 cursor-default">
                  Open Image in New Tab
                </div>
                <div className="px-3 py-2 hover:bg-slate-700 rounded text-sm text-slate-300 cursor-default">
                  Save Image As...
                </div>
                <div className="h-px bg-slate-700 my-1"></div>
                <div className="px-3 py-2 bg-brand-500/20 text-brand-300 hover:bg-brand-500/30 rounded text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors">
                  <Shield className="w-3.5 h-3.5" />
                  Verify with TrustLens
                </div>
              </motion.div>

              {/* Fake Extension Popup */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="absolute -top-6 -left-6 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-64 overflow-hidden"
              >
                <div className="h-10 bg-slate-950 flex items-center px-4 justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-brand-500" />
                    <span className="text-xs font-bold text-white">
                      TrustLens
                    </span>
                  </div>
                  <MoreHorizontal className="w-4 h-4 text-slate-500" />
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Trust Score</div>
                      <div className="text-xl font-bold text-white">98%</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 w-[98%]"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Authentic</span>
                      <span>Suspicious</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Base Image Card - Instagram Style */}
              <div className="bg-white rounded-xl border border-slate-700/50 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 overflow-hidden max-w-sm mx-auto">
                {/* Insta Header */}
                <div className="flex items-center justify-between p-3 border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[2px]">
                      <div className="w-full h-full rounded-full bg-white overflow-hidden">
                        <img
                          src={postImg}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-gray-900 leading-tight">
                        Josh_32 and Smith.Vince
                      </span>
                      <span className="text-[10px] text-gray-500 leading-tight">
                        Paris, France
                      </span>
                    </div>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-gray-600" />
                </div>

                {/* Insta Image */}
                <div className="relative aspect-[4/5] bg-gray-100">
                  <img
                    src={postImg}
                    alt="Social Media Content"
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* TrustLens Overlay UI */}
                  <div className="absolute top-4 right-4 bg-slate-900/95 backdrop-blur-md border border-green-500/50 text-green-400 px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 shadow-xl z-10 animate-pulse-slow">
                    <Shield className="w-3.5 h-3.5 fill-green-500/20" />
                    VERIFIED AUTHENTIC
                  </div>
                </div>

                {/* Insta Footer */}
                <div className="p-3 bg-white">
                  <div className="flex justify-between mb-3">
                    <div className="flex gap-4">
                      <svg
                        className="w-6 h-6 text-red-500 fill-red-500"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                      <svg
                        className="w-6 h-6 text-gray-800"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                      <svg
                        className="w-6 h-6 text-gray-800"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </div>
                    <svg
                      className="w-6 h-6 text-gray-800"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                      />
                    </svg>
                  </div>
                  <div className="font-bold text-sm text-gray-900 mb-1">
                    10,328 likes
                  </div>
                  <div className="text-sm text-gray-900 leading-snug">
                    <span className="font-bold mr-1">Josh_32</span>
                    <span>
                      Just got this new case! 🍞 Love it so much. #bread
                      #phonecase #style
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-2 uppercase tracking-wide">
                    5 days ago
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExtensionTeaser;

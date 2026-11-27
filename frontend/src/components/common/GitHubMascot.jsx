import React, { useState } from "react";
import "./GitHubMascot.css";

const DEFAULT_REPO_URL = "https://github.com/saboo-vivek/Expense_tracker";

/**
 * Floating animated Octocat (monkey-style) mascot linking to the project's GitHub repository.
 */
export default function GitHubMascot({ repoUrl = DEFAULT_REPO_URL }) {
   const [isClicked, setIsClicked] = useState(false);

   function handleClick() {
      setIsClicked(true);
      setTimeout(() => setIsClicked(false), 320);
   }

   return (
      <div className="vantage-mascot-anchor">
         <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit my GitHub repository"
            className={`vantage-mascot-link${isClicked ? " is-clicked" : ""}`}
            onClick={handleClick}
         >
            <div className="vantage-mascot-bubble" aria-hidden="true">
               <span className="vantage-mascot-bubble-idle">Check out my GitHub!</span>
               <span className="vantage-mascot-bubble-hover">Explore my GitHub repositories</span>
            </div>

            <div className="vantage-mascot-avatar">
               <svg
                  className="vantage-octocat-svg"
                  viewBox="0 0 96 96"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
               >
                  {/* Ambient cyan halo behind mascot */}
                  <circle cx="48" cy="50" r="36" fill="url(#octoHalo)" />

                  {/* Playful monkey-style curled tentacle tail */}
                  <path
                     className="vantage-octocat-tail"
                     d="M68 72 C82 70, 88 55, 80 46 C75 41, 69 46, 73 51 C76 54, 80 51, 78 48"
                     stroke="#1f2937"
                     strokeWidth="6"
                     strokeLinecap="round"
                  />
                  <path
                     className="vantage-octocat-tail"
                     d="M68 72 C82 70, 88 55, 80 46 C75 41, 69 46, 73 51 C76 54, 80 51, 78 48"
                     stroke="#00e5ff"
                     strokeOpacity="0.45"
                     strokeWidth="1.5"
                     strokeLinecap="round"
                  />

                  {/* Little tentacle feet */}
                  <path
                     d="M35 76 C33 83, 27 85, 25 81 M43 78 C43 85, 39 87, 37 84 M53 78 C53 85, 57 87, 59 84 M61 76 C63 83, 69 85, 71 81"
                     stroke="#1f2937"
                     strokeWidth="5"
                     strokeLinecap="round"
                  />

                  {/* Body */}
                  <ellipse cx="48" cy="67" rx="18" ry="14" fill="#161b22" stroke="#00e5ff" strokeOpacity="0.45" strokeWidth="1.5" />
                  {/* Cyan collar / badge accent */}
                  <path d="M36 59 Q48 64 60 59" stroke="#00e5ff" strokeWidth="2.2" strokeLinecap="round" />

                  {/* Cat/Monkey Ears */}
                  <path d="M24 35 L20 17 L37 25 Z" fill="#161b22" stroke="#00e5ff" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M72 35 L76 17 L59 25 Z" fill="#161b22" stroke="#00e5ff" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M25 32 L23 21 L34 26 Z" fill="#00e5ff" fillOpacity="0.22" />
                  <path d="M71 32 L73 21 L62 26 Z" fill="#00e5ff" fillOpacity="0.22" />

                  {/* Head */}
                  <ellipse cx="48" cy="40" rx="26" ry="22" fill="#161b22" stroke="#00e5ff" strokeOpacity="0.65" strokeWidth="1.75" />

                  {/* Warm monkey-style face mask */}
                  <path
                     d="M28 43 C28 34, 36 30, 44 33 C46 34, 50 34, 52 33 C60 30, 68 34, 68 43 C68 52, 59 57, 48 57 C37 57, 28 52, 28 43 Z"
                     fill="#f3d5b5"
                  />

                  {/* Expressive blinking eyes */}
                  <g className="vantage-octocat-eyes">
                     <ellipse cx="39" cy="42" rx="3.4" ry="4.4" fill="#0d1117" />
                     <circle cx="40.2" cy="40.4" r="1.2" fill="#ffffff" />
                     <ellipse cx="57" cy="42" rx="3.4" ry="4.4" fill="#0d1117" />
                     <circle cx="58.2" cy="40.4" r="1.2" fill="#ffffff" />
                  </g>

                  {/* Cute nose & playful smile */}
                  <ellipse cx="48" cy="47.5" rx="2.2" ry="1.4" fill="#c97a63" />
                  <path
                     d="M42.5 51 Q48 55 53.5 51"
                     stroke="#6e3b2e"
                     strokeWidth="1.8"
                     strokeLinecap="round"
                     fill="none"
                  />

                  {/* Rosy cheeks */}
                  <ellipse cx="33" cy="47.5" rx="2.6" ry="1.5" fill="#ff7b8a" fillOpacity="0.45" />
                  <ellipse cx="63" cy="47.5" rx="2.6" ry="1.5" fill="#ff7b8a" fillOpacity="0.45" />

                  {/* Waving little arm */}
                  <path
                     className="vantage-octocat-arm"
                     d="M31 63 C22 60, 18 52, 22 46"
                     stroke="#1f2937"
                     strokeWidth="5.5"
                     strokeLinecap="round"
                  />

                  <defs>
                     <radialGradient id="octoHalo" cx="0.5" cy="0.5" r="0.5">
                        <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
                     </radialGradient>
                  </defs>
               </svg>
            </div>
         </a>
      </div>
   );
}

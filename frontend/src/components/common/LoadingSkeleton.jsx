import React from "react";
import "./common.css";

export const LoadingSkeleton = ({ lines = 3, height = "20px", className = "" }) => {
   return (
      <div className={`vantage-skeleton-container ${className}`}>
         {Array.from({ length: lines }).map((_, index) => (
            <div
               key={index}
               className="vantage-skeleton-line"
               style={{
                  height,
                  width: index === lines - 1 && lines > 1 ? "70%" : "100%",
               }}
            />
         ))}
      </div>
   );
};

export const CardSkeleton = () => {
   return (
      <div className="vantage-card-skeleton">
         <div className="vantage-skeleton-line" style={{ height: "14px", width: "40%", marginBottom: "12px" }} />
         <div className="vantage-skeleton-line" style={{ height: "32px", width: "65%", marginBottom: "16px" }} />
         <div className="vantage-skeleton-line" style={{ height: "12px", width: "80%" }} />
      </div>
   );
};

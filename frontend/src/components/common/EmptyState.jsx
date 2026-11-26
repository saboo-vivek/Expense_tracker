import React from "react";
import { FaInbox } from "react-icons/fa";
import "./common.css";

export const EmptyState = ({
   icon: Icon = FaInbox,
   title = "No data found",
   description = "No records currently match your criteria or query.",
   actionText,
   onAction,
}) => {
   return (
      <div className="vantage-empty-state">
         <div className="vantage-empty-state-icon">
            <Icon />
         </div>
         <h4 className="vantage-empty-state-title">{title}</h4>
         <p className="vantage-empty-state-desc">{description}</p>
         {actionText && onAction && (
            <button className="vantage-empty-state-action" onClick={onAction}>
               {actionText}
            </button>
         )}
      </div>
   );
};

export default EmptyState;

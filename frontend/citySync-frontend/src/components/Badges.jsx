import { AlertCircle, CheckCircle, Clock } from "lucide-react";

export const StatusBadge = ({ status }) => {
  const getBadgeSpecs = () => {
    switch (status.toLowerCase()) {
      case "resolved":
        return {
          color: "bg-emerald-100/80 text-emerald-700 border-emerald-200/60 shadow-emerald-500/20",
          icon: <CheckCircle className="w-3.5 h-3.5 mr-1" />
        };
      case "in progress":
        return {
          color: "bg-blue-100/80 text-blue-700 border-blue-200/60 shadow-blue-500/20",
          icon: <Clock className="w-3.5 h-3.5 mr-1" />
        };
      case "pending":
      default:
        return {
          color: "bg-amber-100/80 text-amber-700 border-amber-200/60 shadow-amber-500/20",
          icon: <AlertCircle className="w-3.5 h-3.5 mr-1" />
        };
    }
  };

  const specs = getBadgeSpecs();

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm backdrop-blur-sm ${specs.color}`}>
      {specs.icon}
      {status}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const getBadgeSpecs = () => {
    switch (priority.toLowerCase()) {
      case "urgent":
        return "bg-red-500 text-white shadow-lg shadow-red-500/40 animate-pulse border-red-400";
      case "high":
        return "bg-orange-500 text-white shadow-md shadow-orange-500/30 border-orange-400";
      case "medium":
        return "bg-indigo-500 text-white shadow-md shadow-indigo-500/30 border-indigo-400";
      case "low":
      default:
        return "bg-slate-500 text-white shadow-sm shadow-slate-500/20 border-slate-400";
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] uppercase font-black tracking-wider border ${getBadgeSpecs()}`}>
      {priority}
    </span>
  );
};

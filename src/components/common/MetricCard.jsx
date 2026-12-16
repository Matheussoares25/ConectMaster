import { useState } from "react";
const MetricCard = ({
  title,
  value,
  change,
  changeColor,
  icon: Icon,
  iconColor,
}) => {
  return (
    <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
      {" "}
      <div className="flex items-end justify-between">
        {" "}
        <div>
          {" "}
          <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
            {title}
          </div>{" "}
          <div className="text-2xl font-bold text-gray-800">{value}</div>{" "}
          {change && (
            <div className={`text-xs font-medium ${changeColor}`}>{change}</div>
          )}{" "}
        </div>{" "}
        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-100 text-gray-600">
          {" "}
          <Icon className="w-5 h-5" />{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
};
export default MetricCard;

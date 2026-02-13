"use client";

import HealthOverview from "./components/HealthOverview";
import UpdateSection from "./components/UpdateSection";
import MindCareActivities from "./components/MindCareActivities";
import BodyCareActivities from "./components/BodyCareActivities";
import BlogSection from "./components/BlogSection";

export default function HealthPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-8 space-y-16">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-gray-800">Your Wellness Journey</h1>
        <p className="text-gray-500">Balance for both your body and your mind</p>
      </div>

      {/* Sections */}
      <HealthOverview />
      <UpdateSection />
      <MindCareActivities />
      <BodyCareActivities />
      <BlogSection />
    </div>
  );
}

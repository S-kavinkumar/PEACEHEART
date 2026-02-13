import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route.js";
import { connectDB } from "@/lib/mongodb";
import Update from "@/models/Update";

// Enhanced weight definitions with categories
const mindWeights = {
  categories: [
    { index: 0, weight: 0.25, name: "focus" },
    { index: 1, weight: 0.20, name: "mood" },
    { index: 2, weight: 0.20, name: "stress" },
    { index: 3, weight: 0.20, name: "clarity" },
    { index: 4, weight: 0.15, name: "social" }
  ],
  total: 1.0
};

const bodyWeights = {
  categories: [
    { index: 0, weight: 0.25, name: "energy" },
    { index: 1, weight: 0.25, name: "sleep" },
    { index: 2, weight: 0.20, name: "nutrition" },
    { index: 3, weight: 0.15, name: "exercise" },
    { index: 4, weight: 0.15, name: "recovery" }
  ],
  total: 1.0
};

// Enhanced score calculation with category breakdown
function calculateEnhancedScores(mindAnswers, bodyAnswers) {
  if (!mindAnswers || !bodyAnswers || mindAnswers.length !== 5 || bodyAnswers.length !== 5) {
    return { mind: 0, body: 0, categories: {} };
  }

  // Calculate category scores
  const mindCategoryScores = {};
  let mindRaw = 0;
  
  mindWeights.categories.forEach(category => {
    const score = (mindAnswers[category.index] / 5) * 100;
    mindCategoryScores[category.name] = Math.round(score);
    mindRaw += score * category.weight;
  });

  const bodyCategoryScores = {};
  let bodyRaw = 0;
  
  bodyWeights.categories.forEach(category => {
    const score = (bodyAnswers[category.index] / 5) * 100;
    bodyCategoryScores[category.name] = Math.round(score);
    bodyRaw += score * category.weight;
  });

  // Enhanced sleep impact (more nuanced)
  const sleepQuality = bodyAnswers[1];
  const sleepImpact = calculateSleepImpact(sleepQuality, bodyAnswers);

  return {
    mind: Math.round(Math.min(100, mindRaw + sleepImpact)),
    body: Math.round(Math.min(100, bodyRaw)),
    categories: {
      mind: mindCategoryScores,
      body: bodyCategoryScores
    }
  };
}

// More nuanced sleep impact calculation
function calculateSleepImpact(sleepQuality, bodyAnswers) {
  // Base impact (sleep quality affects mind score)
  let impact = (sleepQuality / 5) * 25; // Up to 25 points
  
  // Consistency bonus/penalty (check if sleep is consistent with other body metrics)
  const energy = bodyAnswers[0];
  const recovery = bodyAnswers[4];
  
  // If sleep is inconsistent with energy levels, reduce impact
  if (Math.abs(sleepQuality - energy) > 2) {
    impact *= 0.7; // 30% reduction for inconsistency
  }
  
  // If good sleep but poor recovery, might indicate other issues
  if (sleepQuality > 3 && recovery < 2) {
    impact *= 0.8; // 20% reduction
  }
  
  return impact;
}

// Enhanced rolling average with trend detection
function calculateEnhancedAverages(history) {
  if (!history || history.length === 0) return { 
    mind: 0, 
    body: 0, 
    trends: { mind: 0, body: 0 },
    consistency: 0
  };

  const now = new Date();
  
  // 60-day window for better trend analysis
  const last60Days = history.filter((h) => {
    const diffDays = (now - new Date(h.submittedAtISO)) / (1000 * 60 * 60 * 24);
    return diffDays <= 60;
  });

  if (last60Days.length === 0) return { 
    mind: 0, 
    body: 0, 
    trends: { mind: 0, body: 0 },
    consistency: 0
  };

  // Calculate averages
  const mindAvg = last60Days.reduce((acc, h) => acc + h.mind, 0) / last60Days.length;
  const bodyAvg = last60Days.reduce((acc, h) => acc + h.body, 0) / last60Days.length;

  // Calculate trends (comparing last 14 days to previous 14 days)
  const sortedHistory = [...last60Days].sort((a, b) => 
    new Date(a.submittedAtISO) - new Date(b.submittedAtISO)
  );
  
  const recentPeriod = sortedHistory.slice(-14);
  const previousPeriod = sortedHistory.slice(-28, -14);
  
  const mindTrend = calculateTrend(recentPeriod, previousPeriod, 'mind');
  const bodyTrend = calculateTrend(recentPeriod, previousPeriod, 'body');
  
  // Calculate response consistency
  const consistency = calculateConsistency(last60Days);

  return { 
    mind: Math.round(mindAvg), 
    body: Math.round(bodyAvg),
    trends: { mind: mindTrend, body: bodyTrend },
    consistency: Math.round(consistency)
  };
}

// Calculate trend direction (-1, 0, 1)
function calculateTrend(recent, previous, type) {
  if (recent.length < 5 || previous.length < 5) return 0;
  
  const recentAvg = recent.reduce((acc, h) => acc + h[type], 0) / recent.length;
  const previousAvg = previous.reduce((acc, h) => acc + h[type], 0) / previous.length;
  
  const difference = recentAvg - previousAvg;
  const percentChange = (difference / previousAvg) * 100;
  
  if (Math.abs(percentChange) < 5) return 0; // Stable
  return percentChange > 0 ? 1 : -1; // Improving or declining
}

// Calculate response consistency (0-100)
function calculateConsistency(history) {
  if (history.length < 7) return 75; // Default for new users
  
  const mindValues = history.map(h => h.mind);
  const bodyValues = history.map(h => h.body);
  
  // Calculate standard deviation (lower = more consistent)
  const mindStdDev = calculateStandardDeviation(mindValues);
  const bodyStdDev = calculateStandardDeviation(bodyValues);
  
  // Convert to consistency score (0-100)
  const maxStdDev = 30; // Assuming scores range 0-100
  const mindConsistency = Math.max(0, 100 - (mindStdDev / maxStdDev * 100));
  const bodyConsistency = Math.max(0, 100 - (bodyStdDev / maxStdDev * 100));
  
  return (mindConsistency + bodyConsistency) / 2;
}

function calculateStandardDeviation(values) {
  const avg = values.reduce((acc, val) => acc + val, 0) / values.length;
  const squareDiffs = values.map(value => Math.pow(value - avg, 2));
  const avgSquareDiff = squareDiffs.reduce((acc, val) => acc + val, 0) / squareDiffs.length;
  return Math.sqrt(avgSquareDiff);
}

// Enhanced update check with adaptive frequency
function shouldShowUpdate(update) {
  if (!update) return true;

  const today = new Date().toISOString().slice(0, 10);
  const lastDate = update.lastUpdatedISO;

  // Already updated today
  if (lastDate === today) return false;

  // Weekly preference check
  if (update.preference === "weekly") {
    const last = new Date(update.lastUpdatedISO);
    const now = new Date();
    const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) return false;
  }

  // For daily preference or weekly that's due
  return true;
}

// ✅ GET - Enhanced with trends and insights
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  await connectDB();
  const update = await Update.findOne({ userId: session.user.id }).lean();

  if (!update) {
    return Response.json({
      preference: "daily",
      lastUpdatedISO: null,
      mindScore: 0,
      bodyScore: 0,
      shouldUpdate: true,
      trends: { mind: 0, body: 0, consistency: 0 }
    });
  }

  // Calculate enhanced metrics
  const hasHistory = update.history && update.history.length > 0;
  const metrics = hasHistory
    ? calculateEnhancedAverages(update.history)
    : { 
        mind: update.mindScore || 0, 
        body: update.bodyScore || 0,
        trends: { mind: 0, body: 0 },
        consistency: 0
      };

  return Response.json({
    ...update,
    mindScore: metrics.mind,
    bodyScore: metrics.body,
    trends: metrics.trends,
    consistency: metrics.consistency,
    shouldUpdate: shouldShowUpdate(update),
  });
}

// ✅ POST - Enhanced with detailed tracking
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();
  await connectDB();

  const { mindAnswers = [], bodyAnswers = [], preference } = body;
  
  // Calculate enhanced scores with category breakdown
  const { mind, body: bodyScore, categories } = calculateEnhancedScores(mindAnswers, bodyAnswers);

  const existing = await Update.findOne({ userId: session.user.id });

  const newEntry = {
    mind,
    body: bodyScore,
    mindAnswers, // Store individual answers for deeper analysis
    bodyAnswers,
    submittedAtISO: new Date().toISOString(),
  };

  let history = existing?.history || [];
  history.push(newEntry);

  // Keep 90 days of history for better trend analysis
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  history = history.filter((h) => new Date(h.submittedAtISO) >= cutoff);

  // Calculate enhanced averages and trends
  const metrics = calculateEnhancedAverages(history);
  
  const updateData = {
    preference: preference || existing?.preference || "daily",
    lastUpdatedISO: new Date().toISOString().slice(0, 10),
    mindScore: metrics.mind,
    bodyScore: metrics.body,
    submittedAtISO: new Date().toISOString(),
    history,
    trends: {
      mind: metrics.trends.mind,
      body: metrics.trends.body,
      consistency: metrics.consistency
    }
  };

  const updated = await Update.findOneAndUpdate(
    { userId: session.user.id },
    { $set: updateData },
    { upsert: true, new: true }
  );

  // Return enhanced response with insights
  return Response.json({ 
    ...updated.toObject(), 
    shouldUpdate: false,
    categories, // Include category breakdown
    trends: metrics.trends,
    consistency: metrics.consistency
  });
}

// ✅ PATCH - Unchanged
export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();
  await connectDB();

  const updated = await Update.findOneAndUpdate(
    { userId: session.user.id },
    { $set: { preference: body.preference } },
    { upsert: true, new: true }
  );

  return Response.json(updated);
}
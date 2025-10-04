"use client";
import React, { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronRight, Dumbbell, Salad, PlayCircle } from "lucide-react";

/**
 * Mass Monster — Mobile-first light UI for iPhone 16 Pro
 * - Two main sections: Workouts / Nutrition
 * - Three stages in each: Beginner (Now), Advanced (4 months), Pro (12+ months)
 * - Exercises show EN + HE names, set/rep/technique, rest, and a weight input per exercise
 * - Each exercise links to a coaching video (YouTube search)
 * - 100% light palette, no dark mode
 */

const LIGHT_BG = "bg-white";
const LIGHT_SURFACE = "bg-slate-50";
const LIGHT_TEXT = "text-slate-800";

// ---------- Shared helpers ----------
const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + " exercise gym machine form")}`;
const enhe = (en: string, he: string) => ({ en, he, video: yt(en) });

type Variant = { label: "Machine" | "Free Weights"; name: { en: string; he: string; video: string } };

type Exercise = {
  name: { en: string; he: string; video: string };
  sets: string;
  reps: string;
  rest?: string;
  technique?: string;
  variants?: Variant[]; // optional explicit variants; if missing we auto-suggest Machine/Free Weights
};

type DayPlan = {
  title: string;
  warmup: Exercise[];
  blocks: { heading: string; exercises: Exercise[] }[];
  finisher?: Exercise[];
};

type Stage = "beginner" | "advanced" | "pro";

// ---------- DATA: WORKOUTS ----------
// Stage 1 (Beginner / Now) — 4 days
const w_beginner: DayPlan[] = [
  {
    title: "Day 1 — Chest + Biceps",
    warmup: [
      { name: enhe("Treadmill (Easy)", "הליכון קל"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Face Pull (cable) – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Incline Chest Press Machine – warm-up", "מכונת לחיצת חזה שיפוע – חימום"), sets: "2", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Chest — heavy to pump",
        exercises: [
          { name: enhe("Incline Chest Press Machine", "מכונת לחיצת חזה בשיפוע"), sets: "4", reps: "10–12", rest: "90–120s", technique: "Last set optional DROP" },
          { name: enhe("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה"), sets: "3", reps: "10–12", rest: "90s" },
          { name: enhe("Pec Deck (Machine Fly)", "פאק דק / פרפר במכונה"), sets: "3", reps: "15–20", rest: "60s" },
          { name: enhe("Cable Fly – High to Low", "קרוס – גבוה לנמוך"), sets: "2", reps: "15–20", rest: "45–60s" },
        ],
      },
      {
        heading: "Biceps / Brachialis",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר קארל"), sets: "3", reps: "10–12", rest: "75s" },
          { name: enhe("Incline Dumbbell Curl", "כפיפת מרפקים על ספסל שיפוע"), sets: "3", reps: "12–15", rest: "60–75s" },
          { name: enhe("Hammer Curl (DB or rope)", "האמר קארל (דאמבלים/חבל)"), sets: "3", reps: "12–15", rest: "60–75s", technique: "Brachialis focus" },
        ],
      },
    ],
    finisher: [
      { name: enhe("Giant Set: Incline Press → Cable Fly → Cable Hammer Curl", "ענק: לחיצת שיפוע → קרוס → האמר כבל"), sets: "2", reps: "15 each", rest: "—", technique: "0–20s transition" },
    ],
  },
  {
    title: "Day 2 — Back (Width-first) + Triceps",
    warmup: [
      { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "4 min", rest: "—" },
      { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Lat Pulldown – warm-up", "משיכת פולי עליון – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Back – width → thickness",
        exercises: [
          { name: enhe("Lat Pulldown – Wide Grip (Machine)", "פולי עליון אחיזה רחבה"), sets: "4", reps: "10–12", rest: "90s", technique: "Last set DROP" },
          { name: enhe("Seated Row Machine", "חתירה בישיבה במכונה"), sets: "3", reps: "12–15", rest: "90s" },
          { name: enhe("T-Bar Row Machine", "טי-בר במכונה"), sets: "3", reps: "10–12", rest: "90s" },
        ],
      },
      {
        heading: "Triceps",
        exercises: [
          { name: enhe("Rope Pushdown", "פשיטת מרפקים בחבל"), sets: "3", reps: "12–15", rest: "60–75s" },
          { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל"), sets: "3", reps: "12–15", rest: "60–75s" },
        ],
      },
    ],
  },
  {
    title: "Day 3 — Legs + Shoulders",
    warmup: [
      { name: enhe("Elliptical (Easy)", "אליפטיקל קל"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Legs",
        exercises: [
          { name: enhe("Leg Press", "לחיצת רגליים"), sets: "4", reps: "10–12", rest: "120s" },
          { name: enhe("Hack Squat Machine", "האק סקוואט במכונה"), sets: "3", reps: "10–12", rest: "120s" },
          { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "3", reps: "15–20", rest: "75s" },
          { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "3", reps: "15–20", rest: "75s" },
        ],
      },
      {
        heading: "Shoulders",
        exercises: [
          { name: enhe("Shoulder Press Machine", "מכונת לחיצת כתפיים"), sets: "3", reps: "10–12", rest: "90s" },
          { name: enhe("Side Lateral Raise Machine", "הרחקות לצד – מכונה"), sets: "3", reps: "12–15", rest: "75s" },
        ],
      },
    ],
  },
  {
    title: "Day 4 — Chest + Arms (Pump)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" },
      { name: enhe("Rope Pushdown – light", "פשיטת מרפקים חבל – קל"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Chest Pump",
        exercises: [
          { name: enhe("Incline Press Machine", "מכונת לחיצת חזה בשיפוע"), sets: "4", reps: "10–12", rest: "90s" },
          { name: enhe("Flat Dumbbell Press", "לחיצת חזה עם דאמבלים"), sets: "3", reps: "10–12", rest: "90s" },
          { name: enhe("Cable Crossovers (Mid)", "קרוס כבלים – אמצע"), sets: "3", reps: "15–20", rest: "75s" },
        ],
      },
      {
        heading: "Arms Pump (Biceps + Triceps)",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "3", reps: "12–15", rest: "75s" },
          { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל (דאמבלים/חבל)"), sets: "3", reps: "12–15", rest: "75s" },
          { name: enhe("Skull Crushers (EZ Bar)", "לחיצה צרפתית – EZ"), sets: "3", reps: "12–15", rest: "75s" },
        ],
      },
    ],
    finisher: [
      { name: enhe("Giant: Cable Fly → Cable Curl → Rope Pushdown", "ענק: קרוס → כפיפת כבל → פושדאון"), sets: "2", reps: "15 each", rest: "—" },
    ],
  },
];

// Stage 2 (Advanced / 4 months)
const w_advanced: DayPlan[] = [
  {
    title: "Day 1 — Chest + Biceps (Adv)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "2", reps: "15", rest: "30–45s" },
      { name: enhe("Incline Press – warm-up", "לחיצת שיפוע – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Chest",
        exercises: [
          { name: enhe("Incline Press Machine", "לחיצת חזה בשיפוע – מכונה"), sets: "5", reps: "8–10", rest: "120s", technique: "Last set REST–PAUSE" },
          { name: enhe("Flat Press Machine", "לחיצת חזה שטוחה – מכונה"), sets: "4", reps: "10–12", rest: "90s", technique: "Last set DROP" },
          { name: enhe("Decline Press Machine", "לחיצת חזה בשיפוע שלילי – מכונה"), sets: "3", reps: "10–12", rest: "90s" },
          { name: enhe("Pec Deck", "פאק דק"), sets: "3", reps: "15–20", rest: "75s" },
          { name: enhe("Cable Fly High→Low", "קרוס גבוה לנמוך"), sets: "3", reps: "20", rest: "60s", technique: "Last set DROP" },
        ],
      },
      {
        heading: "Biceps / Brachialis",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "10–12", rest: "75s", technique: "Last set DROP" },
          { name: enhe("Incline DB Curl", "כפיפת מרפקים שיפוע"), sets: "3", reps: "12–15", rest: "75s" },
          { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "3", reps: "12–15", rest: "75s", technique: "Brachialis focus" },
        ],
      },
    ],
  },
  {
    title: "Day 2 — Back + Triceps (Adv)",
    warmup: [
      { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Pulldown – warm-up", "פול-דאון – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Back",
        exercises: [
          { name: enhe("Lat Pulldown – Wide", "משיכת עליון רחבה"), sets: "5", reps: "10–12", rest: "90s", technique: "Last set DROP" },
          { name: enhe("Medium-Grip Pulldown", "פול-דאון אחיזה בינונית"), sets: "4", reps: "10–12", rest: "90s" },
          { name: enhe("Seated Row Machine", "חתירה בישיבה"), sets: "4", reps: "12–15", rest: "90s" },
          { name: enhe("T-Bar Row", "טי-בר"), sets: "3", reps: "10–12", rest: "90s" },
        ],
      },
      {
        heading: "Triceps",
        exercises: [
          { name: enhe("Rope Pushdown", "פשיטת מרפקים בחבל"), sets: "4", reps: "12–15", rest: "75s", technique: "Last set DROP" },
          { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש"), sets: "3", reps: "12–15", rest: "75s" },
          { name: enhe("Close-Grip Press Machine", "לחיצת חזה צרה – מכונה"), sets: "3", reps: "8–10", rest: "90s" },
        ],
      },
    ],
  },
  {
    title: "Day 3 — Legs + Shoulders (Adv)",
    warmup: [
      { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Legs",
        exercises: [
          { name: enhe("Leg Press", "לחיצת רגליים"), sets: "5", reps: "10–12", rest: "120s", technique: "Last set DROP" },
          { name: enhe("Hack Squat Machine", "האקסקוואט"), sets: "4", reps: "10–12", rest: "120s" },
          { name: enhe("Romanian Deadlift", "דדליפט רומני"), sets: "4", reps: "8–10", rest: "120s" },
          { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "3", reps: "20", rest: "75s", technique: "DROP + Partials" },
          { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "3", reps: "20", rest: "75s" },
        ],
      },
      {
        heading: "Shoulders",
        exercises: [
          { name: enhe("Shoulder Press Machine", "לחיצת כתפיים – מכונה"), sets: "4", reps: "10–12", rest: "90s" },
          { name: enhe("Side Lateral Raise Machine", "הרחקות לצד – מכונה"), sets: "4", reps: "15–20", rest: "75s", technique: "Last set DROP" },
          { name: enhe("Rear Delt Fly Machine", "פליי כתף אחורית – מכונה"), sets: "3", reps: "15–20", rest: "75s" },
        ],
      },
    ],
  },
  {
    title: "Day 4 — Chest + Arms Pump (Adv)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" },
      { name: enhe("Rope Pushdown – light", "פושדאון קל"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Chest Pump",
        exercises: [
          { name: enhe("Incline Press Machine", "לחיצת שיפוע – מכונה"), sets: "4", reps: "10–12", rest: "90s", technique: "REST–PAUSE last" },
          { name: enhe("Flat Dumbbell Press", "לחיצת דאמבלים שטוחה"), sets: "4", reps: "10–12", rest: "90s", technique: "DROP last" },
          { name: enhe("Cable Crossovers", "קרוס כבלים"), sets: "4", reps: "15–20", rest: "75s" },
          { name: enhe("Pec Deck", "פאק דק"), sets: "3", reps: "20–25", rest: "60–75s" },
        ],
      },
      {
        heading: "Arms Pump",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "3", reps: "12–15", rest: "75s", technique: "DROP last" },
          { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "3", reps: "12–15", rest: "75s", technique: "Brachialis focus" },
          { name: enhe("Skull Crushers (EZ)", "סקאל קרשרס (EZ)"), sets: "3", reps: "12–15", rest: "75s", technique: "DROP last" },
          { name: enhe("Rope Pushdowns", "פושדאון בחבל"), sets: "3", reps: "15–20", rest: "75s" },
        ],
      },
    ],
  },
];

// Stage 3 (Pro / 12+ months)
const w_pro: DayPlan[] = [
  {
    title: "Day 1 — Chest + Biceps (PRO)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Incline Press – warm-up", "לחיצת שיפוע – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Chest – max volume",
        exercises: [
          { name: enhe("Incline Press Machine", "לחיצת חזה בשיפוע – מכונה"), sets: "6", reps: "8–10", rest: "120s", technique: "REST–PAUSE last" },
          { name: enhe("Flat Press Machine", "לחיצת חזה שטוחה – מכונה"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP each set" },
          { name: enhe("Decline Press Machine", "לחיצת חזה שלילי – מכונה"), sets: "4", reps: "10–12", rest: "90s" },
          { name: enhe("Pec Deck", "פאק דק"), sets: "4", reps: "15–20", rest: "75s", technique: "DROP last" },
          { name: enhe("Cable Fly High→Low", "קרוס גבוה לנמוך"), sets: "4", reps: "20–25", rest: "60–75s" },
        ],
      },
      {
        heading: "Biceps / Brachialis",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "10–12", rest: "75s", technique: "REST–PAUSE last" },
          { name: enhe("Incline DB Curl", "כפיפת מרפקים על ספסל שיפוע"), sets: "4", reps: "12–15", rest: "75s" },
          { name: enhe("Hammer Curl (DB/Rope)", "הא mér קארל"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last – Brachialis" },
        ],
      },
    ],
    finisher: [
      { name: enhe("Giant: Incline Press → Cable Fly → EZ-Bar Curl → Rope Pushdown", "ענק: לחיצת שיפוע → קרוס → כפיפת EZ → פושדאון"), sets: "3", reps: "15 each", rest: "—" },
    ],
  },
  {
    title: "Day 2 — Back + Triceps (PRO)",
    warmup: [
      { name: enhe("Face Pull – light", "פייס פול קל"), sets: "2", reps: "20", rest: "30–45s" },
      { name: enhe("Pulldown – warm-up", "פול-דאון – חימום"), sets: "1", reps: "15", rest: "45–60s" },
    ],
    blocks: [
      {
        heading: "Back",
        exercises: [
          { name: enhe("Lat Pulldown – Wide", "פול-דאון רחב"), sets: "6", reps: "10–12", rest: "90s", technique: "REST–PAUSE last" },
          { name: enhe("Medium-Grip Pulldown", "פול-דאון בינוני"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP last" },
          { name: enhe("Seated Row Machine", "חתירה בישיבה"), sets: "4", reps: "12–15", rest: "90s" },
          { name: enhe("T-Bar Row", "טי-בר"), sets: "4", reps: "10–12", rest: "90s" },
        ],
      },
      {
        heading: "Triceps",
        exercises: [
          { name: enhe("Rope Pushdown", "פושדאון בחבל"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
          { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל"), sets: "4", reps: "12–15", rest: "75s" },
          { name: enhe("Close-Grip Press Machine", "לחיצה צרה – מכונה"), sets: "4", reps: "8–10", rest: "90s" },
        ],
      },
    ],
  },
  {
    title: "Day 3 — Legs + Shoulders (PRO)",
    warmup: [
      { name: enhe("Bike (Easy)", "אופניים קלים"), sets: "1", reps: "5 min", rest: "—" },
      { name: enhe("Leg Extension – warm-up", "פשיטת רגליים – חימום"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Legs",
        exercises: [
          { name: enhe("Leg Press", "לחיצת רגליים"), sets: "6", reps: "10–12", rest: "120s", technique: "DROP last" },
          { name: enhe("Hack Squat Machine", "האקסקוואט"), sets: "5", reps: "10–12", rest: "120s" },
          { name: enhe("Romanian Deadlift", "דדליפט רומני"), sets: "4", reps: "8–10", rest: "120s" },
          { name: enhe("Leg Extension", "פשיטת רגליים"), sets: "4", reps: "20", rest: "75s", technique: "DROP + Partials" },
          { name: enhe("Seated Leg Curl", "כפיפת רגליים בישיבה"), sets: "4", reps: "20", rest: "75s" },
        ],
      },
      {
        heading: "Shoulders",
        exercises: [
          { name: enhe("Shoulder Press Machine", "לחיצת כתפיים מכונה"), sets: "4", reps: "8–10", rest: "90s" },
          { name: enhe("Side Lateral Raise Machine", "הרחקות לצד מכונה"), sets: "5", reps: "15–20", rest: "75s", technique: "DROP each set" },
          { name: enhe("Rear Delt Fly Machine", "פליי כתף אחורית"), sets: "4", reps: "15–20", rest: "75s" },
        ],
      },
    ],
  },
  {
    title: "Day 4 — Chest + Arms (PRO Pump)",
    warmup: [
      { name: enhe("Pec Deck – light", "פאק דק קל"), sets: "1", reps: "20", rest: "30–45s" },
      { name: enhe("Rope Pushdown – light", "פושדאון קל"), sets: "1", reps: "20", rest: "30–45s" },
    ],
    blocks: [
      {
        heading: "Chest Pump",
        exercises: [
          { name: enhe("Incline Press Machine", "לחיצת שיפוע – מכונה"), sets: "5", reps: "8–10", rest: "90s", technique: "REST–PAUSE last" },
          { name: enhe("Flat Dumbbell Press", "לחיצת דאמבלים שטוחה"), sets: "5", reps: "10–12", rest: "90s", technique: "DROP last" },
          { name: enhe("Cable Crossovers (Mid)", "קרוס כבלים – אמצע"), sets: "5", reps: "20", rest: "75s" },
          { name: enhe("Pec Deck", "פאק דק"), sets: "4", reps: "25", rest: "60–75s" },
        ],
      },
      {
        heading: "Arms Pump",
        exercises: [
          { name: enhe("Preacher Curl Machine", "מכונת פריצ׳ר"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
          { name: enhe("Incline DB Curl", "כפיפת מרפקים שיפוע"), sets: "4", reps: "12–15", rest: "75s" },
          { name: enhe("Hammer Curl (DB/Rope)", "האמר קארל"), sets: "4", reps: "15", rest: "75s", technique: "DROP last – Brachialis" },
          { name: enhe("Skull Crushers (EZ)", "סקאל קרשרס (EZ)"), sets: "4", reps: "12–15", rest: "75s", technique: "DROP last" },
          { name: enhe("Rope Pushdowns", "פושדאון בחבל"), sets: "4", reps: "20", rest: "75s" },
          { name: enhe("Overhead Rope Extension", "פשיטת מרפק מעל הראש"), sets: "4", reps: "15", rest: "75s" },
        ],
      },
    ],
  },
];

// ---------- Variants helper (auto Machine / Free-Weights) ----------
function variantPair(mEN: string, mHE: string, fEN: string, fHE: string): any[] {
  return [
    { label: "Machine", name: enhe(mEN, mHE) },
    { label: "Free Weights", name: enhe(fEN, fHE) },
  ];
}

function autoVariants(baseEN: string): any[] | null {
  const k = baseEN.toLowerCase();
  // Chest
  if (k.includes("incline") && k.includes("press")) return variantPair("Incline Chest Press Machine", "מכונת לחיצת חזה בשיפוע", "Incline Dumbbell Press", "לחיצת חזה בשיפוע עם דאמבלים");
  if ((k.includes("flat") and k.includes("press")) or k.includes("flat chest press")) return variantPair("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה", "Flat Barbell/Dumbbell Press", "לחיצת חזה שטוחה מוט/דאמבלים");
  if (k.includes("decline") && k.includes("press")) return variantPair("Decline Chest Press Machine", "מכונת לחיצת חזה שלילי", "Decline Barbell Press", "לחיצת חזה שלילית עם מוט");
  if (k.includes("pec deck") || k.includes("machine fly")) return variantPair("Pec Deck (Machine Fly)", "פרפר במכונה (פאק דק)", "Dumbbell Fly (Flat/Incline)", "פליי דאמבלים (שטוח/שיפוע)");
  if (k.includes("cable fly") || k.includes("crossovers")) return variantPair("Cable Fly / Crossovers", "קרוס כבלים", "Dumbbell Fly (Incline/Flat)", "פליי דאמבלים (שיפוע/שטוח)");
  if (k.includes("flat dumbbell press")) return variantPair("Flat Chest Press Machine", "מכונת לחיצת חזה שטוחה", "Flat Dumbbell Press", "לחיצת חזה עם דאמבלים");
  // Back
  if (k.includes("lat pulldown")) return variantPair("Lat Pulldown Machine", "משיכת פולי עליון", "Assisted Pull-up (band) / Landmine Pull-down", "מתח בסיוע גומיה / לאנדמיין פול-דאון");
  if (k.includes("seated row")) return variantPair("Seated Row Machine", "חתירה בישיבה במכונה", "One-Arm Dumbbell Row", "חתירת דאמבל יד אחת");
  if (k.includes("t-bar row")) return variantPair("T-Bar Row Machine", "טי-בר במכונה", "Landmine Row", "לאנדמיין רואו");
  if (k.includes("straight-arm pulldown")) return variantPair("Straight-Arm Cable Pulldown", "פול-דאון ידיים ישרות", "Dumbbell Pullover", "פול-אובר דאמבל");
  // Triceps
  if (k.includes("rope pushdown")) return variantPair("Cable Rope Pushdown", "פשיטת מרפקים בחבל (כבל)", "EZ-Bar Skull Crushers", "סקאל קרשרס עם מוט EZ");
  if (k.includes("overhead rope extension")) return variantPair("Cable Overhead Rope Extension", "פשיטת מרפק מעל הראש – חבל", "Overhead Dumbbell Triceps Extension", "פשיטת מרפק מעל הראש עם דאמבל");
  if (k.includes("close-grip press")) return variantPair("Close-Grip Chest Press Machine", "לחיצת חזה צרה – מכונה", "Close-Grip Barbell Bench Press", "לחיצת חזה צרה עם מוט");
  // Biceps
  if (k.includes("preacher curl")) return variantPair("Preacher Curl Machine", "מכונת פריצ׳ר קארל", "EZ-Bar Preacher Curl (Bench)", "פריצ׳ר עם מוט EZ על ספסל");
  if (k.includes("incline dumbbell curl")) return variantPair("Biceps Curl Machine", "מכונת כפיפת מרפקים", "Incline Dumbbell Curl", "כפיפת מרפקים על ספסל שיפוע");
  if (k.includes("hammer curl")) return variantPair("Cable Rope Hammer Curl", "האמר קארל בכבל", "Dumbbell Hammer Curl", "האמר קארל עם דאמבלים");
  // Shoulders
  if (k.includes("shoulder press")) return variantPair("Shoulder Press Machine", "מכונת לחיצת כתפיים", "Seated Dumbbell Shoulder Press", "לחיצת כתפיים דאמבלים בישיבה");
  if (k.includes("lateral raise")) return variantPair("Lateral Raise Machine", "הרחקות לצד – מכונה", "Dumbbell Lateral Raise", "הרחקות לצד עם דאמבלים");
  if (k.includes("rear delt fly")) return variantPair("Rear Delt Fly Machine", "פליי כתף אחורית – מכונה", "Dumbbell/Cable Rear Delt Fly", "פליי כתף אחורית דאמבלים/כבל");
  // Legs
  if (k.includes("leg press")) return variantPair("Leg Press Machine", "לחיצת רגליים במכונה", "Back Squat (controlled)", "סקוואט גב (טווח נשלט)");
  if (k.includes("hack squat")) return variantPair("Hack Squat Machine", "האקסקוואט במכונה", "Front Barbell Squat", "סקוואט קדמי עם מוט");
  if (k.includes("leg extension")) return variantPair("Leg Extension Machine", "פשיטת רגליים במכונה", "Sissy Squat (supported) / Banded Quad Extension", "סיסי סקוואט נתמך / פשיטת קוואד עם רצועות");
  if (k.includes("seated leg curl")) return variantPair("Seated Leg Curl Machine", "כפיפת רגליים בישיבה", "Dumbbell Leg Curl (between feet)", "כפיפת רגליים עם דאמבל בין כפות הרגליים");
  if (k.includes("romanian deadlift")) return variantPair("Smith Machine Romanian Deadlift", "דדליפט רומני סמית׳", "Romanian Deadlift (Barbell/Dumbbells)", "דדליפט רומני מוט/דאמבלים");
  return null;
}

// ---------- UI ----------
function SectionHeader({ icon: Icon, title, subtitle }: { icon: any; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="p-2 rounded-xl bg-slate-100"><Icon className="w-5 h-5" /></div>
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

function ExerciseRow({ ex }: { ex: any }) {
  const variants = ex.variants && ex.variants.length ? ex.variants : (autoVariants(ex.name.en) || [{ label: "Machine", name: ex.name }]);
  const [choice, setChoice] = React.useState<any>(variants[0]);
  const [weight, setWeight] = React.useState("");
  return (
    <div className="grid grid-cols-12 items-start gap-2 py-3 border-b border-slate-200 last:border-none">
      <div className="col-span-7">
        <div className="font-medium leading-tight">{choice.name.en}</div>
        <div className="text-xs text-slate-500">{choice.name.he}</div>
        <div className="mt-1 flex items-center gap-2">
          <select className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white" value={choice.label}
            onChange={(e)=>{ const nx = variants.find((v:any)=>v.label===e.target.value as any) || variants[0]; setChoice(nx); }}>
            {variants.map((v:any,i:number)=> <option key={i} value={v.label}>{v.label}</option>)}
          </select>
          <a href={choice.name.video} target="_blank" className="text-xs underline inline-flex items-center gap-1"><PlayCircle className="w-4 h-4"/>Video</a>
        </div>
      </div>
      <div className="col-span-3 text-xs leading-tight">
        <div>Sets: <span className="font-semibold">{ex.sets}</span></div>
        <div>Reps: <span className="font-semibold">{ex.reps}</span></div>
        {ex.rest && <div>Rest: <span className="font-semibold">{ex.rest}</span></div>}
        {ex.technique && <div className="text-[11px] text-slate-500">{ex.technique}</div>}
      </div>
      <div className="col-span-2 flex flex-col items-end gap-2">
        <input value={weight} onChange={(e)=>setWeight((e.target as any).value)} placeholder="kg" className="h-8 text-right border border-slate-300 rounded-md px-2 py-1" />
      </div>
    </div>
  );
}

function DayCard({ plan }: { plan: any }) {
  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden shadow-sm">
      <div className="px-4 pt-4"><h3 className="text-base font-semibold flex items-center gap-2"><span>🏋️‍♂️</span>{plan.title}</h3></div>
      <div className="px-4 pb-4">
        <div className="w-full">
          <div className="border-b"><button className="w-full flex justify-between items-center py-3 text-left font-medium">Warm-up (חימום)<span className="text-slate-400">▾</span></button></div>
          <div className="pb-3">{plan.warmup.map((ex:any, i:number)=> <ExerciseRow key={i} ex={ex} />)}</div>
          {plan.blocks.map((b:any, i:number)=> (
            <div key={i} className="border-b">
              <button className="w-full flex justify-between items-center py-3 text-left font-medium">{b.heading}<span className="text-slate-400">▾</span></button>
              <div className="pb-3">{b.exercises.map((ex:any, j:number)=> <ExerciseRow key={j} ex={ex} />)}</div>
            </div>
          ))}
          {plan.finisher && (
            <div className="border-b">
              <button className="w-full flex justify-between items-center py-3 text-left font-medium">Finisher<span className="text-slate-400">▾</span></button>
              <div className="pb-3">{plan.finisher.map((ex:any, i:number)=> <ExerciseRow key={i} ex={ex} />)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WorkoutStage({ stage }: { stage: any }) {
  const data = stage === "beginner" ? w_beginner : stage === "advanced" ? w_advanced : w_pro;
  const subtitle = stage === "beginner" ? "Now" : stage === "advanced" ? "4 months" : "12+ months";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 py-2"><div className="p-2 rounded-xl bg-slate-100">🏋️‍♂️</div><div><h2 className="text-lg font-semibold tracking-tight">{`Workouts — ${String(stage).toUpperCase()}`}</h2><p className="text-xs text-slate-500">{subtitle}</p></div></div>
      {data.map((d:any, i:number)=> <DayCard key={i} plan={d} />)}
    </div>
  );
}

function MacroLine({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between py-1 text-sm"><span className="text-slate-500">{label}</span><span className="font-semibold">{value}</span></div>;
}

function NutritionStage({ stage }: { stage: any }) {
  const d = (nutrition as any)[stage];
  const title = stage === "beginner" ? "Beginner (Now)" : stage === "advanced" ? "Advanced (4 months)" : "Pro (12+ months)";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 py-2"><div className="p-2 rounded-xl bg-slate-100">🥗</div><div><h2 className="text-lg font-semibold tracking-tight">{`Nutrition — ${title}`}</h2></div></div>
      <div className="rounded-2xl border border-slate-200 shadow-sm">
        <div className="pt-4 px-4 pb-4">
          <MacroLine label="Calories" value={d.kcal} />
          <MacroLine label="Protein" value={d.protein} />
          <MacroLine label="Carbs" value={d.carbs} />
          <MacroLine label="Fat" value={d.fat} />
        </div>
      </div>
      {d.meals.map((m:any, i:number)=> (
        <div key={i} className="rounded-2xl border border-slate-200">
          <div className="pb-2 px-4 pt-4"><h3 className="text-base">{m.title}</h3></div>
          <div className="pt-0 px-4 pb-4">
            <ul className="list-disc pl-5 text-sm space-y-1">
              {m.items.map((it:any, j:number)=> <li key={j}>{it}</li>)}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <main className={`bg-white text-slate-800 min-h-dvh w-full font-sans`}>
      <div className="mx-auto max-w-screen-sm px-4 py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight">Mass Monster • iPhone Training & Nutrition</h1>
          <p className="text-sm text-slate-500">Two sections • Light theme only • EN UI · Exercise names in EN + HE</p>
        </header>
        <div className="w-full">
          <div className="p-1 grid grid-cols-2 rounded-2xl bg-slate-100">
            <button className="px-3 py-2 text-sm rounded-xl bg-white shadow font-semibold">Workouts</button>
            <button className="px-3 py-2 text-sm rounded-xl opacity-70">Nutrition</button>
          </div>
        </div>
      </div>
    </main>
  );
}

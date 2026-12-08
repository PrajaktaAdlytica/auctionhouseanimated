"use client";

import {useEffect} from "react";
import {mountHomeMotion} from "@/lib/home-motion";

export default function HomeMotion() {
  useEffect(() => mountHomeMotion(), []);
  return null;
}

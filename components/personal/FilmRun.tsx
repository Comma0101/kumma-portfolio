"use client";

import { useEffect } from "react";
import { runFilm } from "./filmRun";

export default function FilmRun() {
  useEffect(() => runFilm(document.querySelector<HTMLElement>("[data-film]")), []);
  return null;
}

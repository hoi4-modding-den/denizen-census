import { redirect } from "next/navigation";

export const instant = false;

export default function CensusIndex() {
  redirect("/census/introduction");
}
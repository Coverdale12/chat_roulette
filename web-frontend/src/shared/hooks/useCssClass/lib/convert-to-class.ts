import type { classListType } from "../types/class-list.types";

export function convertToClass (classList: classListType){
  return classList.filter(Boolean).join(' ');
}

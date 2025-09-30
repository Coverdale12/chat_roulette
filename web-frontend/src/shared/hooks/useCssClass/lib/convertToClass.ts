import type { classListType } from "../types/classList";

export function convertToClass (classList: classListType){
  return classList.filter(Boolean).join(' ');
}
